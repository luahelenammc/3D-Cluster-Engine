# LMS 3D Cluster Engine

Uma engine web genérica para visualizar, explorar e editar grafos 3D organizados por clusters. O renderer recebe um snapshot mutável; o dataset canônico permanece separado, validado, migrável e exportável.

[**Abrir a engine**](https://luahelenammc.github.io/3D-Cluster-Engine/) · [**Explorar o dataset de demonstração**](https://luahelenammc.github.io/3D-Cluster-Engine/?dataset=demo) · [Instalação local](#quick-start) · [Contrato do grafo](docs/DATA_CONTRACT.md)

**Explorando o ecossistema de IA Moon?** Comece pelo [Bootstrap de Configuração Personalizada de IA](https://github.com/luahelenammc/Moon-Cortex/blob/main/AI_ECOSYSTEM_BOOTSTRAP.md), que apresenta as quatro arquiteturas públicas e recomenda os componentes mais úteis com base no contexto realmente disponível sobre você.

## Second Mind 0.4 · Knowledge Compiler

O [Knowledge Compiler](docs/SECOND_MIND_04.md) adiciona wiki derivada cumulativa, revisão seletiva, memória de retomada, busca BM25 e vetores Ollama locais opcionais, temporalidade revisada, vault Obsidian com round-trip somente da nota humana e ferramentas MCP stdio somente leitura. O `GraphDataset 1.1`, o renderer e os controles de consentimento não mudam. O compilador não sintetiza semanticamente o corpus inteiro sem evidências.

## Knowledge Engine · Second Mind 0.3 (integração de conhecimento)

O motor 3D continua como superfície espacial, mas o **Knowledge Engine** amplia a camada Second Mind com:
- ledger de afirmações, provas por trechos, fingerprint e revisão humana;
- extração semântica opcional em chunks via a ponte existente, somente após consentimento;
- alertas de aliases e contradições, atualização incremental e rastreio de alterações;
- consulta local lexical + topológica, caminhos dirigidos e citações;
- comunidades, pontes estruturais e overlays de evidências/inferências;
- exportação de vault Obsidian + Canvas e GraphML, prévia de Graphify sem importação automática;
- nível de detalhe (LOD) por clusters, reversível e sem alterar o grafo canônico.

**Importante:** não há inferência semântica automática ao abrir um vault; não se presume qualidade de extração com modelo fraco. Obsidian Canvas é exportação unidirecional neste estágio. O contrato `GraphDataset 1.1` permanece intacto. Consulte [`docs/KNOWLEDGE_ENGINE.md`](docs/KNOWLEDGE_ENGINE.md) para segurança, limitações e provas de QA.

## GitHub Pages

O projeto é uma SPA Vite inteiramente estática. Todo push para `main` executa lint, testes, build e publicação pelo workflow `.github/workflows/deploy-pages.yml`. Pull requests e branches de trabalho passam por `.github/workflows/validate.yml`.

Superfície pública:

```text
https://luahelenammc.github.io/3D-Cluster-Engine/
```

## Biblioteca de projetos publicados

Datasets persistentes vivem em `public/datasets/<dataset_id>/dataset.json` e tornam-se selecionáveis quando recebem uma entrada válida em `public/datasets/registry.json`.

Abertura direta:

```text
https://luahelenammc.github.io/3D-Cluster-Engine/?dataset=<dataset_id>
```

O registry possui contrato próprio em `schema/dataset-registry.schema.json`. Antes de publicar um novo corpus, siga `docs/DATASET_PUBLISHING_PROTOCOL.md`: inventário, decisão ontológica, fixture pequena, dataset canônico 1.1, validação, registro, CI, deploy e inspeção pública.

Importações manuais continuam locais. Carregar um JSON pelo navegador não o adiciona automaticamente à biblioteca pública.

## O que já funciona

- renderer WebGL com órbita, zoom, foco e fit;
- posicionamento semântico tridimensional por três eixos configuráveis;
- física 3D com alvos semânticos, coesão por cluster e forças de links;
- cores estáveis por ID de cluster;
- busca, filtros, seleção, vizinhança e inspector;
- edição de nós e metadata; criação e exclusão de nós e links;
- Neighborhood Illumination com continuidade durante drag em mouse e toque;
- contrato canônico estrito 1.1 com JSON Schema público completo;
- normalização explícita de formatos externos e migração 1.0 → 1.1;
- importação de JSON canônico, split JSON, CSV e bundle Marble;
- exportação para JSON canônico com validação antes da serialização;
- relatório textual acessível em Markdown, com eixos semânticos, filtros ativos, relações declaradas e referências de evidência armazenadas;
- registry público, seletor de projetos e URLs compartilháveis por dataset;
- layout live, hybrid e baked;
- autosave local, undo/redo, temas e painéis responsivos.

## Second Mind local

A versão `0.2.1` mantém a camada local de fontes Markdown, propostas `GraphDeltaProposal`, consultas com evidência e histórico semântico, e separa seleção leve de inspeção deliberada. A visão 2D continua sendo projeção de runtime; `GraphDataset` permanece no contrato canônico 1.1.

- mapa documental de arquivos e links ou geração de candidatos semânticos;
- ingestão limitada a 2.000 arquivos Markdown, 5 MiB por arquivo e 25 MiB por seleção;
- manifestação com fingerprints, âncoras, tags, links internos e diff que expõe renomeações ambíguas;
- propostas exigem evidência presente na fonte atual e passam pela validação local antes de qualquer transação;
- consultas lexicais montam pacotes pequenos com trechos e referências verificáveis;
- histórico semântico local, com prévia antes da restauração;
- escrita direta de Markdown está disponível em navegadores com File System Access API, por handle escolhido pelo usuário, permissão solicitada somente ao aplicar, verificação de fingerprint e releitura do arquivo;
- a escrita atualiza apenas um bloco `lms3d:node` gerenciado; em navegadores sem handle gravável, a proposta exportável continua disponível;
- um clique/tap seleciona e ilumina a vizinhança; duplo clique no desktop ou `Detalhes` abre o inspector sem apagar a seleção ao fechar;
- rótulos usam prioridade, orçamento por zoom e os modos `Essenciais`, `Contexto` e `Mais`; 2D e 3D preservam o mesmo estado de seleção;
- ponte de IA é opcional. Sem provedor, use o compilador determinístico, exporte o pacote ou importe resposta estruturada.

O app estático não contém chave de provedor. O servidor companheiro Node fica preso a `127.0.0.1` por padrão. Para uma interface de rede, exige token de acesso, CORS restrito e HTTPS na terminação remota.

Veja [`docs/SECOND_MIND.md`](docs/SECOND_MIND.md) para fluxos, contratos, privacidade e limites operacionais.

## Quick start

```bash
npm install
npm run dev
```

Validação:

```bash
npm run lint
npm run test
npm run build
```

## Contrato dos dados

O schema público e soberano está em `schema/graph-dataset.schema.json`. O contrato vigente é `1.1`:

```json
{
  "schemaVersion": "1.1",
  "meta": { "id": "meu-grafo", "title": "Meu grafo", "version": "1.0.0" },
  "clusters": [{ "id": "a", "label": "Cluster A" }],
  "nodes": [{ "id": "n1", "label": "Nó 1", "cluster": "a" }],
  "links": []
}
```

Leis principais:

- `clusters` é sempre obrigatório;
- todo nó referencia um cluster declarado;
- todo link possui `id`, `source` e `target` estáveis;
- propriedades estruturais desconhecidas são rejeitadas;
- extensões de projeto vivem em `extensions` ou `metadata`;
- arquivos 1.1 são estritos e nunca são silenciosamente reparados;
- arquivos 1.0 são aceitos apenas pela camada de migração.

Documentação completa:

- `docs/DATA_CONTRACT.md`;
- `docs/COMPATIBILITY_MATRIX.md`;
- `docs/MIGRATION_1.0_TO_1.1.md`;
- `docs/DATASET_PUBLISHING_PROTOCOL.md`.

## Pipeline externo → interno

```mermaid
flowchart TB
  source["Arquivo ou dataset externo"] --> adapter["Adapter e validação"]
  adapter --> canonical["GraphDataset canônico 1.1"]
  canonical --> store["GraphStore · estado soberano"]
  store --> runtime["RuntimeGraph · snapshot clonado"]
  runtime --> view3d["Renderer 3D"]
  runtime --> view2d["Projeção 2D · Z preservado"]
  canonical --> report["JSON ou relatório acessível em Markdown"]
```

O renderer nunca recebe o objeto canônico original. `GraphStore.getRuntimeSnapshot()` clona nós e links, calcula `semanticTarget` e só então entrega o corpo mutável à biblioteca gráfica.

## Posicionamento semântico por três eixos

Cada dataset pode declarar três eixos independentes em `layout.axes`. O preset genérico usa:

- **X — Território:** ordem declarada dos clusters;
- **Y — Progressão:** campo numérico `level`, com profundidade do grafo como fallback;
- **Z — Centralidade relacional:** soma ponderada das conexões do nó.

Fontes disponíveis: `field`, `cluster`, `degree`, `inDegree`, `outDegree`, `graphDepth`, `stableIndex`.

```json
{
  "layout": {
    "axes": {
      "enabled": true,
      "x": { "enabled": true, "source": "cluster", "label": "Território" },
      "y": { "enabled": true, "source": "field", "field": "level", "label": "Progressão", "missing": "graphDepth" },
      "z": { "enabled": true, "source": "degree", "label": "Centralidade relacional" }
    }
  }
}
```

Os alvos são calculados sobre o dataset inteiro. Filtrar a visualização não redefine silenciosamente o significado espacial.

## Importadores

- **Canonical JSON 1.1:** estrito e full-fidelity.
- **Canonical JSON 1.0:** migrado para 1.1 com relatório.
- **Split JSON:** `nodes.json`, `links.json` e sidecars opcionais `clusters.json`, `meta.json`, `layout.json`, `visual.json`, `extensions.json`.
- **CSV:** `nodes.csv`, `links.csv`, `clusters.csv` opcional e sidecars JSON; `meta.*` suporta tipos e caminhos aninhados.
- **Marble:** `topics.json` e `dependencies.json`, preservando a direção `prerequisite → topic`.

Todos os arquivos são processados no navegador. Não há telemetria, upload de dataset ou backend obrigatório.

## Envelope de performance declarado

| Superfície | Nós | Links |
|---|---:|---:|
| Mobile recomendado | 750 | 2.500 |
| Desktop recomendado | 2.000 | 8.000 |
| Fronteira de stress | 5.000 | 20.000 |

Acima do envelope desktop, a validação emite warnings. Acima da fronteira de stress, responsividade não é prometida sem level of detail, agregação e degradação visual.

## Arquitetura

- `schema`: contratos públicos do dataset e do registry;
- `src/data/normalize.ts`: migração e alfândega;
- `src/data/adapters.ts`: dialetos externos;
- `src/data/registry.ts`: validação, resolução e carregamento de datasets publicados;
- `src/data/validate.ts`: validação estrutural, semântica e de escala;
- `src/data/graph-store.ts`: autoridade canônica e histórico;
- `src/core/spatial.ts`: eixos, métricas derivadas e alvos semânticos;
- `src/renderer`: renderer e forças 3D;
- `src/second-mind`: ingestão local, evidências, propostas, histórico e export de patches;
- `companion`: ponte Node opcional, com segredo do provedor no servidor;
- `src/ui`: interface, shell de publicação e controller de interação;
- `tests/fixtures`: corpos válidos, legados e deliberadamente quebrados.

## Limitações atuais

- edição de cluster e link existente está disponível na store, mas a interface prioriza criar links e editar nós;
- importação ZIP e captura de screenshot exportada ainda não entram nesta fase; o relatório textual é uma projeção separada;
- a fixture Marble real não é redistribuída;
- acessibilidade do espaço 3D segue parcial; busca, filtros, inspector, projeção 2D e relatório textual oferecem rotas complementares;
- guias geométricos 3D completos para os eixos ainda podem ser adicionados;
- datasets acima do envelope declarado exigem QA em hardware-alvo.

## Créditos

Usa `3d-force-graph`, Three.js, `d3-force-3d`, AJV, React, Vite e Vitest. O adapter Marble se baseia na taxonomia pública de `withmarbleapp/os-taxonomy`; nenhum dado Marble é redistribuído nesta entrega.

Licença do código ainda depende de decisão da owner. Veja `LICENSE_PENDING.md`.
