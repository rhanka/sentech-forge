# Fiches existantes — propositions avant / après

Date : 2026-11-06. Branche : `feat/redesign-content`.

Règle du propriétaire (Q8 du dossier `dossier.md`) : **ne pas retoucher l'existant**. Aucun fichier existant de `src/content/**` n'est modifié, renommé ni supprimé sur cette branche. Ce document présente, fiche par fiche, les changements proposés ; chacun attend une validation explicite avant écriture.

Les nouvelles fiches, offres et solutions de cette branche portent déjà les clés `group:` et `offer:`. Elles gardent aussi la clé `category:` pour rester lisibles par le chargeur actuel (`src/lib/content.ts`).

## (a) Classement des fiches existantes

Valeurs de `group` : `strategy-architecture` (Stratégie et architecture d'entreprise), `data-platforms` (Architecture de données et plateformes), `applied-ai` (IA appliquée), `fast-products` (Produits livrés rapidement), `augmented-engineering` (Ingénierie logicielle augmentée). Valeurs de `offer` : `poc`, `mvp`, `architecture`.

Changement proposé pour chaque fiche : ajouter deux lignes au frontmatter, `group: <valeur>` et `offer: <valeur>`, dans le fichier FR et dans le fichier EN. Rien d'autre.

| id | Fichier FR | Fichier EN | `category` actuelle | `group` proposé | `offer` proposée | Motif |
|---|---|---|---|---|---|---|
| `separation` | `fr/separation.md` | `en/separation.md` | FR : `Strategy` · EN : `[Strategy, Architecture]` | `strategy-architecture` | `architecture` | Stratégie TI de séparation ; écart FR/EN de catégorie, voir notes |
| `justice` | `fr/justice.md` | `en/justice.md` | `[Strategy, Architecture, Innovation]` | `strategy-architecture` | `architecture` | Feuille de route données et IA |
| `interior` | `fr/interior.md` | `en/interior.md` | `[Strategy, Architecture]` | `strategy-architecture` | `architecture` | Stratégie et gouvernance des données |
| `cloud` | `fr/cloud.md` | `en/cloud.md` | `[Strategy, Architecture]` | `strategy-architecture` | `architecture` | Stratégie cloud souverain, RFI/RFP |
| `riotinto` | `fr/riotinto.md` | `en/riotinto.md` | `Strategy` | `strategy-architecture` | `architecture` | Feuille de route jumeau numérique |
| `nethris` | `fr/payroll.md` | `en/payroll.md` | `Strategy` | `strategy-architecture` | `architecture` | Feuille de route IA ; le prototype RAG reste secondaire |
| `expri` | `fr/expri.md` | `en/expri.md` | `Strategy` | `strategy-architecture` | `architecture` | Transformation SAFe |
| `safe-governance` | `fr/safe-governance.md` | `en/safe-governance.md` | `Architecture` | `strategy-architecture` | `architecture` | Gouvernance SAFe |
| `airbus` | `fr/rampup.md` | `en/rampup.md` | `Strategy` | `strategy-architecture` | `architecture` | Scale-Up A220, maturité des processus ; fiche non réécrite |
| `airbus-ai` | `fr/airbus-ai.md` | `en/airbus-ai.md` | `Architecture` | `strategy-architecture` | `architecture` | Framework d'architecture IA ; reste distinct du nouveau cas `airbus-ai-architecture` |
| `maritime` | `fr/maritime.md` | `en/maritime.md` | `[Strategy, Architecture, Innovation]` | `data-platforms` | `architecture` | Pôle de données du Saint-Laurent (SODES) ; fiche non réécrite |
| `interior-gov` | `fr/interior-gov.md` | `en/interior-gov.md` | `[Architecture, Innovation]` | `data-platforms` | `architecture` | Offre PaaS données et IA |
| `advanced-analytics` | `fr/advance-analytics.md` | `en/advance-analytics.md` | `[Architecture, Innovation]` | `data-platforms` | `mvp` | 50 tableaux de bord déployés sur 100 préfectures |
| `datalab-mi` | `fr/datalab-mi.md` | `en/datalab-mi.md` | `[Innovation, Strategy]` | `data-platforms` | `architecture` | Création et direction du lab données et IA |
| `curateur` | `fr/curateur.md` | `en/curateur.md` | `Innovation` | `applied-ai` | `poc` | Étude complétée d'un PoC ; voir (b) pour le texte |
| `nlp-justice` | `fr/nlp-justice.md` | `en/nlp-justice.md` | FR : `[Architecture, Innovation, Opérations]` · EN : `[Architecture, Innovation, Operations]` | `applied-ai` | `mvp` | Anonymisation NLP industrialisée ; écart FR/EN de valeur, voir notes |
| `non-conformites-ai` | `fr/non-conformites-ai.md` | `en/non-conformities-ai.md` | `Innovation` | `applied-ai` | `poc` | PoC IA générative |
| `ia-flash` | `fr/ia-flash.md` | `en/ia-flash.md` | `Innovation` | `applied-ai` | `mvp` | Vision par ordinateur embarquée |
| `previsecours` | `fr/previsecours.md` | `en/previsecours.md` | `Innovation` | `applied-ai` | `mvp` | IA prédictive en service |
| `matchid` | `fr/matchid.md` | `en/matchid.md` | `Innovation` | `applied-ai` | `mvp` | Moteur d'appariement industrialisé |
| `genai-chatbot` | absent | `en/genai-chatbot.md` | `Innovation` | `applied-ai` | `poc` | Assistant IA générative ; FR à créer, voir (c) |
| `histovec` | `fr/histovec.md` | `en/histovec.md` | `Innovation` | `fast-products` | `mvp` | Service public en production |
| `cartav` | `fr/cartav.md` | `en/cartav.md` | `Innovation` | `fast-products` | `mvp` | Outil de cartographie livré |
| `ideation-ai` | `fr/ideation-ai.md` | `en/ideation-ai.md` | `[Innovation, Strategy]` | `fast-products` | `poc` | PoC d'idéation ; reste distinct du nouveau cas `top-ai-ideas` |

Répartition obtenue, nouvelles fiches comprises (12 nouvelles + 24 existantes = 36) :

| `group` | Existantes | Nouvelles | Total |
|---|---|---|---|
| `strategy-architecture` | 10 | 2 (`airbus-usecase-prioritization`, `airbus-ai-architecture`) | 12 |
| `data-platforms` | 4 | 0 | 4 |
| `applied-ai` | 7 | 3 (`council-minutes-events`, `airbus-bpmn`, `airbus-hr-assistant`) | 10 |
| `fast-products` | 3 | 5 (`radar-immo`, `top-ai-ideas`, `wave-invoicing`, `tax-accounting`, `cv-formatting`) | 8 |
| `augmented-engineering` | 0 | 2 (`sdlc-security`, `augmented-architecture`) | 2 |

Notes sur l'existant (constats, aucune correction faite) :
- `separation` : la catégorie diffère entre FR (`Strategy`) et EN (`[Strategy, Architecture]`).
- `nlp-justice` : le FR porte `Opérations`, valeur absente du type `BusinessCase.category` ; le filtre actuel ne la reconnaît pas.
- `justice` et `nlp-justice` : la clé `url` n'existe qu'en FR.
- `non-conformites-ai` : même id, mais noms de fichiers différents (`non-conformites-ai.md` en FR, `non-conformities-ai.md` en EN).
- `rampup.md` porte l'id `airbus` et `payroll.md` l'id `nethris` : le nom de fichier ne correspond pas à l'id.
- `curateur` : le sous-titre dit « MVP » alors que le texte décrit une étude et un PoC. L'offre proposée est `poc` ; le sous-titre reste tel quel dans l'« après » de (b), sauf décision contraire.

## (b) Fiche Curateur public

Changement proposé : remplacer les chiffres du site (« +50 % d'efficacité, détection de 30 % à 85 % ») par celui du CV (« couverture de détection de 50 % à 95 % »), ajouter `group` et `offer`, et garder le reste du texte tel quel, fautes comprises. Une variante avec corrections typographiques est donnée à part.

### FR — avant (`src/content/business-cases/fr/curateur.md`, texte intégral)

```markdown
---
id: curateur
icon: AlertTriangle
order: 8
category: Innovation
published: true
---

# Stratégie IA Fraude - Curateur Public

## Détection de fraude • MVP

Le curateur souhaitait évaluer les opportunité d'usage de l'intelligence artificielle pour l'amélioration de ses mission. Une étude complétée d'un PoC a permis de démontrer la faisabilité d'une amélioration de l'efficicent de 50% tout en améliorant la détection des dossiers problématiques (passage de 30 à 85%). L'étude a permis de définir les features et d'encadrer ls biais liés aux données sensibles et à la faible quantités d données.
```

### FR — après

```markdown
---
id: curateur
icon: AlertTriangle
order: 8
category: Innovation
group: applied-ai
offer: poc
published: true
---

# Stratégie IA Fraude - Curateur Public

## Détection de fraude • MVP

Le curateur souhaitait évaluer les opportunité d'usage de l'intelligence artificielle pour l'amélioration de ses mission. Une étude complétée d'un PoC a permis de démontrer la faisabilité d'une amélioration de la couverture de détection des dossiers problématiques de 50 % à 95 %. L'étude a permis de définir les features et d'encadrer ls biais liés aux données sensibles et à la faible quantités d données.
```

Variante optionnelle (mêmes chiffres, fautes corrigées : « opportunités », « missions », « les biais », « faible quantité de données ») :

> Le curateur souhaitait évaluer les opportunités d'usage de l'intelligence artificielle pour l'amélioration de ses missions. Une étude complétée d'un PoC a permis de démontrer la faisabilité d'une amélioration de la couverture de détection des dossiers problématiques de 50 % à 95 %. L'étude a permis de définir les features et d'encadrer les biais liés aux données sensibles et à la faible quantité de données.

### EN — avant (`src/content/business-cases/en/curateur.md`, texte intégral)

```markdown
---
id: curateur
icon: AlertTriangle
order: 8
category: Innovation
published: true
---

# AI Fraud Strategy - Public Curator

## Fraud detection • MVP

The curator sought to evaluate how AI could enhance its mission. A study followed by a PoC demonstrated a feasible 50% efficiency gain while raising problematic case detection from 30% to 85%. The work defined the feature set and safeguarded against bias linked to sensitive data and limited volumes.
```

### EN — après

```markdown
---
id: curateur
icon: AlertTriangle
order: 8
category: Innovation
group: applied-ai
offer: poc
published: true
---

# AI Fraud Strategy - Public Curator

## Fraud detection • MVP

The curator sought to evaluate how AI could enhance its mission. A study followed by a PoC demonstrated the feasibility of raising detection coverage of problematic cases from 50% to 95%. The work defined the feature set and safeguarded against bias linked to sensitive data and limited volumes.
```

## (c) Écart FR/EN : `genai-chatbot`

Constat : 23 fiches FR, 24 fiches EN. `src/content/business-cases/en/genai-chatbot.md` n'a pas d'équivalent FR.

### EN — existant (`src/content/business-cases/en/genai-chatbot.md`, inchangé)

```markdown
---
id: genai-chatbot
title: Generative AI Chatbot
subtitle: Intelligent virtual assistant
icon: MessageSquare
order: 9
category: Innovation
published: true
---

Creation of a virtual assistant based on generative AI (GPT) to automate customer support, answer complex questions, and improve user experience with advanced contextual understanding.
```

### FR — après (nouveau fichier proposé : `src/content/business-cases/fr/genai-chatbot.md`)

```markdown
---
id: genai-chatbot
title: Chatbot IA générative
subtitle: Assistant virtuel intelligent
icon: MessageSquare
order: 9
category: Innovation
group: applied-ai
offer: poc
published: true
---

Création d'un assistant virtuel fondé sur l'IA générative (GPT) pour automatiser le support client, répondre aux questions complexes et améliorer l'expérience utilisateur grâce à une compréhension fine du contexte.
```

Si la proposition est validée, le fichier EN reçoit les mêmes deux lignes `group: applied-ai` et `offer: poc`.

## (d) Contenus que la nouvelle page d'accueil n'utilise plus

Nouvel accueil décidé (Q4) : Hero · Offres · Cas · Solutions · À propos · Blog · Contact. Les fichiers suivants ne sont plus affichés par l'accueil. Ils restent dans git, intacts ; aucun n'est supprimé.

| Dossier | Fichiers FR et EN | Composant actuel | Remplacé par |
|---|---|---|---|
| `src/content/services/` | `strategy.md`, `governance.md`, `development.md`, `optimization.md` | `Services.svelte`, `ServiceDetails.svelte` | `src/content/offers/` (PoC, MVP, architecture) et la section Cas classée par `group` |
| `src/content/engagement/` | `fulltime.md`, `parttime.md`, `fixed.md` | `EngagementModels.svelte` | Offre architecture (temps partiel ou plein temps) et offre PoC (forfait) |
| `src/content/sectors/` | `manufacturing.md`, `public.md`, `finance.md`, `startups.md` | `Sectors.svelte` | Section Cas (les secteurs se lisent dans les clients nommés) |
| `src/content/values/` | `fullstack.md`, `innovation.md`, `roi.md`, `flexibility.md`, `pragmatic.md`, `openness.md` | `Values.svelte` | Rien : retirées selon Q4-A |

Restent utilisés : `hero/main.md`, `about/main.md`, `contact/main.md`, `blog/**`, `business-cases/**`.

### Fichier existant à modifier pour l'accueil : `hero/{fr,en}/quicklinks.md`

Les 5 cartes du hero pointent aujourd'hui vers Services, Secteurs, Valeurs, Engagement et Blog. Q4 fixe les nouvelles cartes : PoC, MVP, Architecture, Cas, Solutions. Ce fichier existant n'est pas modifié sur cette branche ; proposition ci-dessous. Les ancres (`targetId`) sont à confirmer avec le code des nouvelles sections.

#### FR — avant (`src/content/hero/fr/quicklinks.md`)

```markdown
---
id: services
icon: Lightbulb
order: 1
targetId: services
---

# Services

- Stratégie IT, Data & IA
- Gouvernance & Architecture
- Développements Innovants
- Optimisation des Opérations

---
id: sectors
icon: Factory
order: 2
targetId: sectors
---

# Secteurs d'Expertise

- Manufacturier
- Secteur Public
- Services Financiers
- Startups

---
id: values
icon: Heart
order: 3
targetId: values
---

# Valeurs

- Expertise tout en un
- Innovation & Disruption
- Orienté ROI et valeur d'affaires
- Flexibilité

---
id: engagement
icon: Handshake
order: 4
targetId: engagement
---

# Modèles d'Engagement

- Mandat Full Time
- Part Time
- Forfaits Fixes

---
id: blog
icon: Newspaper
order: 5
targetId: blog
---

# Blog

- Articles de fond
- Retours d'expérience
- Stratégie IT, Data & IA
```

#### FR — après

```markdown
---
id: poc
icon: FlaskConical
order: 1
targetId: offer-poc
---

# Discovery / PoC

- 1 mois, 3 000 $
- Outillage IA inclus
- Proposition en 1 à 2 semaines

---
id: mvp
icon: Rocket
order: 2
targetId: offer-mvp
---

# Développement / MVP

- 10 à 20 k$
- Un premier cas en production

---
id: architecture
icon: Compass
order: 3
targetId: offer-architecture
---

# Architecture

- Entreprise, données et IA
- Temps partiel ou plein temps

---
id: cases
icon: Briefcase
order: 4
targetId: cases
---

# Cas

- Stratégie et architecture
- IA appliquée
- Produits livrés rapidement

---
id: solutions
icon: Sparkles
order: 5
targetId: solutions
---

# Solutions

- h2a
- Engram
- Sentropic
- Design system
```

#### EN — après (`src/content/hero/en/quicklinks.md`)

```markdown
---
id: poc
icon: FlaskConical
order: 1
targetId: offer-poc
---

# Discovery / PoC

- 1 month, $3,000 CAD
- AI tooling included
- Proposal within 1 to 2 weeks

---
id: mvp
icon: Rocket
order: 2
targetId: offer-mvp
---

# Development / MVP

- $10,000 to $20,000 CAD
- A first use case in production

---
id: architecture
icon: Compass
order: 3
targetId: offer-architecture
---

# Architecture

- Enterprise, data and AI
- Part time or full time

---
id: cases
icon: Briefcase
order: 4
targetId: cases
---

# Cases

- Strategy and architecture
- Applied AI
- Fast-delivered products

---
id: solutions
icon: Sparkles
order: 5
targetId: solutions
---

# Solutions

- h2a
- Engram
- Sentropic
- Design system
```

L'« avant » EN suit la même structure que l'« avant » FR (Services, Secteurs, Valeurs, Engagement, Blog), en anglais.

## Décisions attendues

| # | Fiche ou fichier | Choix |
|---|---|---|
| 1 | Tableau (a) : `group` et `offer` des 24 fiches existantes | valider en bloc, ou ligne par ligne |
| 2 | Curateur (b) | « après » tel quel, ou variante avec fautes corrigées ; sous-titre « MVP » gardé ou non |
| 3 | `genai-chatbot` FR (c) | créer le fichier FR proposé |
| 4 | `hero/{fr,en}/quicklinks.md` (d) | remplacer par les 5 nouvelles cartes |
| 5 | Notes sur l'existant (a) | corriger ou laisser les écarts FR/EN constatés |
