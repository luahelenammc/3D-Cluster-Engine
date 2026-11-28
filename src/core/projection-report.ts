import { computeSemanticTargets, resolveSemanticAxes } from "./spatial";
import type { GraphDataset, GraphViewMode, SemanticAxisConfig } from "./types";

export interface AccessibleProjectionOptions {
  viewMode: GraphViewMode;
  visibleNodeIds?: readonly string[];
  visibleLinkIds?: readonly string[];
  visibleClusterIds?: readonly string[];
  visibleLinkTypes?: readonly string[];
  selectedNodeId?: string | null;
  knowledgeMode?: "semantic" | "evidence" | "inferred" | "contested" | "path";
  highlightedLinkIds?: readonly string[];
  lodActive?: boolean;
}

function plain(value: unknown): string {
  const raw = typeof value === "string" ? value : String(value ?? "");
  return raw
    .replace(/\r?\n/g, " ")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\\/g, "\\\\")
    .replace(/([\x60*_{}\x5b\x5d()#+!|])/g, "\\$1");
}

function axisValue(value: number | undefined, axis: SemanticAxisConfig, axesEnabled: boolean): string {
  if (!axesEnabled || !axis.enabled) return "desligado";
  return Number.isFinite(value) ? Number(value).toFixed(2) : "indisponível";
}

function axisState(axis: SemanticAxisConfig, axesEnabled: boolean): string {
  return axesEnabled && axis.enabled ? "habilitado" : "desligado";
}

function citationReferences(link: GraphDataset["links"][number]): string {
  const secondMind = link.metadata?.secondMind;
  if (!secondMind || typeof secondMind !== "object" || Array.isArray(secondMind)) return "Sem referência específica registrada.";
  const evidence = (secondMind as Record<string, unknown>).evidence;
  if (!Array.isArray(evidence) || evidence.length === 0) return "Sem referência específica registrada.";

  const refs = evidence.slice(0, 20).map((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return "";
    const ref = entry as Record<string, unknown>;
    const locator = [ref.path, ref.sourceId].find((value) => typeof value === "string" && value.trim());
    const anchor = typeof ref.anchor === "string" && ref.anchor ? "#" + ref.anchor : "";
    const fingerprint = typeof ref.fingerprint === "string" && ref.fingerprint ? " · fingerprint " + ref.fingerprint.slice(0, 12) : "";
    return [typeof locator === "string" ? locator + anchor : "localizador não declarado", fingerprint].filter(Boolean).join("");
  }).filter(Boolean);
  const omitted = evidence.length > 20 ? ` (${evidence.length - 20} referência(s) adicionais omitidas)` : "";
  return refs.length ? refs.join("; ") + omitted : "Sem referência específica registrada.";
}

function relationLabel(link: GraphDataset["links"][number]): string {
  return typeof link.metadata?.relation === "string" ? link.metadata.relation : link.type || "related";
}

/** Creates an on-demand, text-first projection from the current canonical graph. */
export function buildAccessibleProjectionMarkdown(dataset: GraphDataset, options: AccessibleProjectionOptions): string {
  if (dataset.nodes.length > 5000 || dataset.links.length > 20000) {
    throw new Error("O grafo excede o limite seguro do relatório (5.000 nós ou 20.000 links).");
  }

  const visibleNodeIds = options.visibleNodeIds ? new Set(options.visibleNodeIds) : null;
  const visibleLinkIds = options.visibleLinkIds ? new Set(options.visibleLinkIds) : null;
  const nodes = dataset.nodes.filter((node) => !visibleNodeIds || visibleNodeIds.has(node.id));
  const nodeIds = new Set(nodes.map((node) => node.id));
  const links = dataset.links.filter((link) =>
    (!visibleLinkIds || visibleLinkIds.has(link.id)) && nodeIds.has(link.source) && nodeIds.has(link.target),
  );
  const axes = resolveSemanticAxes(dataset.layout);
  const targets = computeSemanticTargets(dataset.nodes, dataset.links, dataset.clusters, axes);
  const clusterById = new Map(dataset.clusters.map((cluster) => [cluster.id, cluster]));
  const clusterOrder = new Map(dataset.clusters.map((cluster, index) => [cluster.id, index]));
  const orderedNodes = [...nodes].sort((a, b) =>
    (clusterOrder.get(a.cluster) ?? 0) - (clusterOrder.get(b.cluster) ?? 0)
    || a.label.localeCompare(b.label)
    || a.id.localeCompare(b.id),
  );
  const selectedVisible = options.selectedNodeId && nodeIds.has(options.selectedNodeId) ? options.selectedNodeId : null;
  const highlighted = new Set(options.highlightedLinkIds || []);
  const axisRows = (["x", "y", "z"] as const).map((dimension) => {
    const axis = axes[dimension];
    const source = axis.source === "field" ? `field:${axis.field || "não declarado"}` : axis.source;
    return `| ${dimension.toUpperCase()} | ${plain(axis.label)} | ${plain(source)} | ${axisState(axis, axes.enabled)} |`;
  });
  const sourceLines = [
    dataset.meta.source ? `- Fonte declarada no dataset: ${plain(dataset.meta.source)}` : "- Fonte declarada no dataset: não informada.",
    dataset.meta.license ? `- Licença declarada: ${plain(dataset.meta.license)}` : "- Licença declarada: não informada.",
    dataset.meta.attribution?.length ? `- Atribuição: ${dataset.meta.attribution.map(plain).join("; ")}` : "- Atribuição: não informada.",
  ];
  const nodeRows = orderedNodes.map((node) => {
    const point = targets.get(node.id);
    const summary = typeof node.metadata?.summary === "string" ? node.metadata.summary : "—";
    const tags = node.tags?.length ? node.tags.map(plain).join(", ") : "—";
    const cluster = clusterById.get(node.cluster);
    const state = node.id === selectedVisible ? "selecionado" : "—";
    return `| ${plain(node.id)} | ${plain(node.label)} | ${plain(cluster?.label || node.cluster)} | ${axisValue(point?.x, axes.x, axes.enabled)} | ${axisValue(point?.y, axes.y, axes.enabled)} | ${axisValue(point?.z, axes.z, axes.enabled)} | ${tags} | ${plain(summary)} | ${state} |`;
  });
  const nodeLabelById = new Map(dataset.nodes.map((node) => [node.id, node.label]));
  const linkRows = links.map((link) => {
    const direction = link.directed === true ? "direcionada →" : "não direcionada ↔";
    const weight = Number.isFinite(link.weight) ? String(link.weight) : "não declarado";
    const overlay = highlighted.has(link.id) ? "destacado na camada visível" : "—";
    return `| ${plain(link.id)} | ${plain(nodeLabelById.get(link.source) || link.source)} (${plain(link.source)}) | ${plain(relationLabel(link))} | ${plain(nodeLabelById.get(link.target) || link.target)} (${plain(link.target)}) | ${direction} | ${weight} | ${plain(citationReferences(link))} | ${overlay} |`;
  });
  const viewLabel = options.viewMode === "2d" ? "2D (plano XY; Z semântico preservado)" : "3D";
  const knowledgeMode = options.knowledgeMode || "semantic";
  const clusterFilter = options.visibleClusterIds
    ? options.visibleClusterIds.map((id) => plain(clusterById.get(id)?.label || id)).join(", ") || "nenhum"
    : "não especificado";
  const typeFilter = options.visibleLinkTypes
    ? options.visibleLinkTypes.map(plain).join(", ") || "nenhum"
    : "não especificado";
  const lodNote = options.lodActive
    ? "O LOD estava ativo na interface; este relatório expande os nós e relações canônicos atualmente visíveis, não os supernós agregados."
    : "O relatório lista os nós e relações canônicos atualmente visíveis.";
  const overlayNote = knowledgeMode === "semantic"
    ? "Camada Knowledge Engine: sem camada diagnóstica ativa."
    : `Camada Knowledge Engine exibida: ${plain(knowledgeMode)}. O destaque é estado de apresentação e não reclassifica relações ou evidências.`;
  const hiddenNodes = dataset.nodes.length - nodes.length;
  const hiddenLinks = dataset.links.length - links.length;

  return [
    `# Mapa textual de inspeção — ${plain(dataset.meta.title)}`,
    "",
    `- Dataset: ${plain(dataset.meta.id)} · schema ${plain(dataset.schemaVersion)} · versão ${plain(dataset.meta.version)}`,
    `- Projeção da interface: ${viewLabel} · ${nodes.length} de ${dataset.nodes.length} nós · ${links.length} de ${dataset.links.length} relações`,
    `- Filtros de clusters: ${clusterFilter}`,
    `- Filtros de tipos de relação: ${typeFilter}`,
    `- Ocultos pelos filtros: ${hiddenNodes} nós · ${hiddenLinks} relações`,
    `- LOD: ${options.lodActive ? "ativo" : "inativo"}`,
    `- Nó selecionado: ${selectedVisible ? plain(nodeLabelById.get(selectedVisible) || selectedVisible) + " (" + plain(selectedVisible) + ")" : "nenhum"}`,
    "",
    "## Fonte e escopo",
    ...sourceLines,
    "- Gerado sob demanda no navegador a partir do dataset aberto e dos filtros atuais; nenhum envio remoto é feito por esta exportação.",
    "- O arquivo pode conter nomes, metadados ou referências privadas do dataset importado. Revise antes de compartilhar.",
    "",
    "## Como ler este mapa",
    "- X, Y e Z são alvos semânticos calculados sobre o dataset canônico completo, antes dos filtros; não são coordenadas atuais da câmera nem uma reinterpretação do grafo filtrado.",
    "- Em 2D, Z não ocupa profundidade visível, mas seu valor semântico continua listado quando o eixo está habilitado.",
    "- Proximidade espacial, agrupamento visual e linhas entre nós não demonstram causalidade, similaridade, qualidade de evidência ou apoio.",
    "- Tipos, direções e pesos abaixo repetem os valores declarados no dataset. Referências de evidência são as registradas em `metadata.secondMind.evidence`; este relatório não revalida as fontes.",
    "- Cores são auxiliares; os nomes de cluster, estados e direções também aparecem em texto.",
    `- ${lodNote}`,
    `- ${overlayNote}`,
    "",
    "## Eixos semânticos",
    "| Eixo | Rótulo | Origem | Estado |",
    "|---|---|---|---|",
    ...axisRows,
    "",
    "## Nós visíveis",
    "| ID | Nó | Cluster | X alvo | Y alvo | Z semântico | Tags | Resumo declarado | Estado |",
    "|---|---|---|---:|---:|---:|---|---|---|",
    ...(nodeRows.length ? nodeRows : ["| — | Nenhum nó visível | — | — | — | — | — | — | — |"]),
    "",
    "## Relações visíveis",
    "| ID | Origem | Relação declarada | Destino | Direção | Peso | Referências registradas | Camada |",
    "|---|---|---|---|---|---:|---|---|",
    ...(linkRows.length ? linkRows : ["| — | Nenhuma relação visível | — | — | — | — | — | — |"]),
    "",
  ].join("\n");
}
