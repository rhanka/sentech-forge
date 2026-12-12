---
id: engram
title: Engram
subtitle: Mémoire en graphe pour les agents, un « LLM wiki » enrichi
order: 2
icon: BrainCircuit
url: https://github.com/rhanka/engram
published: true
cases:
  - council-minutes-events
  - sdlc-security
---

Engram structure vos documents et votre code en graphe, publié comme un wiki que vos agents parcourent. Chaque information garde sa source.

### Proposition de valeur

- **Provenance** : chaque réponse renvoie aux sources dont elle provient.
- **Wiki pour les agents** : vos agents explorent des pages reliées plutôt que des extraits isolés.
- **Recherche automatique** (en spécification) : une boucle d'extraction d'information évaluée par benchmark. Seuls les modèles qui passent le banc de mesure enrichissent la mémoire.
- **Mémoire dormante** (en conception) : la mémoire se consolide hors des heures de travail. Un modèle rédige, un autre vérifie.
- **Suivi des consommations** : un bilan de tokens accompagne chaque exécution.
- **Ouvert** : paquet npm public, intégrable dans vos applications.

### Cas d'usage

- **Détection d'événements dans les procès-verbaux municipaux** : approche LLM-Wiki et RAG en graphe sur les procès-verbaux des conseils.
- **SDLC et sécurité augmentés par l'IA** : graphe de la demande, de la spec et des tests, gitops, graphe d'architecture, décisions et harnais.
