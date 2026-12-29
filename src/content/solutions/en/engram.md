---
id: engram
title: Engram
subtitle: Graph memory for agents, an enriched "LLM wiki"
order: 2
icon: BrainCircuit
url: https://github.com/rhanka/engram
published: true
cases:
  - council-minutes-events
  - sdlc-security
---

Engram structures your documents and code as a graph, published as a wiki that your agents browse. Every piece of information keeps its source.

### Value proposition

- **Provenance**: every answer points back to the sources it comes from.
- **A wiki for agents**: your agents explore linked pages rather than isolated excerpts.
- **Automated research** (specified): an information-extraction loop evaluated by benchmark. Only the models that pass the benchmark enrich the memory.
- **Dormant memory** (in design): the memory consolidates outside working hours. One model drafts, another verifies.
- **Usage tracking**: a token report comes with every run.
- **Open**: public npm package that you can integrate into your applications.

### Use cases

- **Event detection in municipal council minutes**: LLM-Wiki and graph RAG approach over council minutes.
- **AI-augmented SDLC and security**: graph of request, spec and tests, gitops, architecture graph, decisions and harness.
