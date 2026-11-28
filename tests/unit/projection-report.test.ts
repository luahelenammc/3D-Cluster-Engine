import { describe, expect, it } from "vitest";
import { computeSemanticTargets, resolveSemanticAxes } from "../../src/core/spatial";
import { buildAccessibleProjectionMarkdown } from "../../src/core/projection-report";
import type { GraphDataset } from "../../src/core/types";
import fixtureRaw from "../fixtures/valid/full-v1.1.json";

const fixture = fixtureRaw as GraphDataset;

describe("accessible graph projection report", () => {
  it("preserves semantic axis targets while filtering only the rendered text projection", () => {
    const node = fixture.nodes[0];
    const link = fixture.links.find((candidate) => candidate.source === node.id || candidate.target === node.id);
    const before = structuredClone(fixture);
    const targets = computeSemanticTargets(fixture.nodes, fixture.links, fixture.clusters, resolveSemanticAxes(fixture.layout));
    const report = buildAccessibleProjectionMarkdown(fixture, {
      viewMode: "2d",
      visibleNodeIds: [node.id],
      visibleLinkIds: link ? [link.id] : [],
      visibleClusterIds: [node.cluster],
      visibleLinkTypes: link ? [link.type || "related"] : [],
      selectedNodeId: node.id,
    });

    expect(report).toContain("2D (plano XY; Z semântico preservado)");
    expect(report).toContain("Proximidade espacial, agrupamento visual e linhas entre nós não demonstram causalidade");
    expect(report).toContain("| ID | Nó | Cluster | X alvo | Y alvo | Z semântico |");
    expect(report).toContain(Number(targets.get(node.id)?.x).toFixed(2));
    expect(report).toContain("1 de " + fixture.nodes.length + " nós");
    expect(report).toContain("0 de " + fixture.links.length + " relações");
    expect(fixture).toEqual(before);
  });

  it("copies stored evidence locators without quoting or revalidating source text", () => {
    const dataset = structuredClone(fixture);
    const link = dataset.links[0];
    link.metadata = {
      ...link.metadata,
      secondMind: {
        evidence: [{
          sourceId: "source:fixture.md",
          path: "notes/fixture.md",
          anchor: "claim",
          fingerprint: "1234567890abcdef",
          quote: "PRIVATE QUOTE THAT MUST NOT BE COPIED",
        }],
      },
    };
    const report = buildAccessibleProjectionMarkdown(dataset, { viewMode: "3d" });

    expect(report).toContain("notes/fixture.md\\#claim");
    expect(report).toContain("fingerprint 1234567890ab");
    expect(report).not.toContain("PRIVATE QUOTE THAT MUST NOT BE COPIED");
    expect(report).toContain("este relatório não revalida as fontes");
  });

  it("escapes untrusted Markdown and states empty filters explicitly", () => {
    const dataset = structuredClone(fixture);
    dataset.nodes[0].label = "[x](https://example.invalid) | <tag>";
    const report = buildAccessibleProjectionMarkdown(dataset, {
      viewMode: "2d",
      visibleNodeIds: [dataset.nodes[0].id],
      visibleLinkIds: [],
      visibleClusterIds: [dataset.nodes[0].cluster],
      visibleLinkTypes: [],
    });
    const emptyReport = buildAccessibleProjectionMarkdown(dataset, {
      viewMode: "2d",
      visibleNodeIds: [],
      visibleLinkIds: [],
      visibleClusterIds: [],
      visibleLinkTypes: [],
    });

    expect(report).toContain("\\[x\\]\\(https://example.invalid\\)");
    expect(report).toContain("\\|");
    expect(report).toContain("&lt;tag&gt;");
    expect(emptyReport).toContain("Filtros de clusters: nenhum");
    expect(emptyReport).toContain("Nenhum nó visível");
    expect(emptyReport).toContain("Nenhuma relação visível");
  });

  it("states when graph projections exceed the report safety limit", () => {
    const oversized = structuredClone(fixture);
    oversized.nodes = Array.from({ length: 5001 }, (_, index) => ({
      ...fixture.nodes[0],
      id: `node-${index}`,
      label: `Node ${index}`,
    }));
    expect(() => buildAccessibleProjectionMarkdown(oversized, { viewMode: "3d" })).toThrow(/limite seguro/);
  });
});
