---
id: code-factory-2026
icon: Workflow
order: 7
date: 2026-12-15
readTime: 6 min de lecture
---

# L’usine de code : ce que 2026 a changé

Lors de ma keynote à la conférence /dev/mtl du 27 novembre 2026, j'ai proposé de regarder autrement le cycle de développement logiciel. Plutôt que de parler des capacités des modèles, j'ai choisi de représenter l'organisation qui permet de les exploiter : une usine de code.

Mon travail d'architecte et mes propres développements mènent au même constat : notre capacité de production a changé plus vite que notre organisation.

La question n'est plus seulement de savoir comment produire du code avec l'IA. Elle porte sur notre capacité à gouverner cette production.

## 2022 : une production artisanale

!vue[Le cycle de développement avant les agents](usine/y22)

En 2022, je représente le développement logiciel comme une succession de postes occupés par des humains. La spécification, l'écriture du code, la revue et le déploiement constituent une chaîne de production relativement lisible.

Chaque étape mobilise des compétences identifiées. Les responsabilités sont distribuées entre des personnes, et les coûts correspondent principalement au temps qu'elles consacrent au projet.

Cette organisation présente des limites, notamment dans sa capacité à paralléliser les développements. Mais elle conserve une certaine cohérence entre la vitesse de production et la capacité de validation.

## Fin 2025 : le copilote et la saturation de la revue

!vue[La production accélère, la revue s'accumule](usine/y25)

Avec les copilotes, nous avons initialement conservé cette organisation. Nous avons ajouté de l'intelligence artificielle aux postes existants, sans nécessairement revoir leurs responsabilités ni leurs interactions.

Sur mes propres développements, l'indice d'activité pour 2025 atteint un facteur de 4,77. Calculé le 23 novembre 2026, cet indice couvre 114 dépôts et inclut l'activité des agents.

Cette évolution s'accentue ensuite. Je passe de 3 541 commits sur toute l'année 2025 à 37 116 au 22 novembre 2026, année incomplète, agents inclus.

Ces chiffres mesurent un volume d'activité, pas la qualité du logiciel ni la valeur livrée. Ils ne permettent donc pas de conclure à un gain de productivité équivalent.

Le problème apparaît lorsque les développements arrivent plus rapidement en revue. Le rapport Faros sur l'ingénierie du printemps 2026 indique un temps de revue multiplié par cinq [à vérifier].

C'est le constat que j'ai formulé pendant la keynote :

> « On a produit plus vite. On n'a pas décidé plus vite. »

## Ce qui accélère réellement

!vue[Évolution du nombre de modèles et de leur autonomie](journee/timeline)

Le relevé d'Epoch AI, consulté le 21 novembre 2026, indique environ 110 modèles notables recensés chaque année depuis 2023.

Cette série ne montre pas d'accélération régulière du nombre de modèles recensés. En revanche, l'évolution de leur capacité à exécuter des tâches de manière autonome mérite notre attention.

Calculé dans le dépôt de la keynote sur les données de METR, l'horizon de tâche double en 218, 150 puis 114 jours [à vérifier].

Ces résultats diffèrent des durées publiées par METR. Je les présente donc comme un calcul à vérifier, plutôt que comme des valeurs directement établies par cet organisme.

C'est cette progression de l'autonomie qui m'intéresse. Elle permet d'envisager une organisation dans laquelle l'agent ne se limite plus à assister ponctuellement un développeur.

## 2026 : construire une usine plutôt qu'équiper des postes

!vue[L'usine agentique : de l'intention à la production](usine/y26)

Dans l'organisation que je propose, l'entrée de la chaîne est une intention humaine, formalisée dans une spécification. Les agents prennent ensuite en charge une boucle de développement, de test, de revue et de correction.

L'humain conserve la responsabilité des objectifs, des arbitrages et des conditions de mise en production.

Pour encadrer cette autonomie, j'utilise le concept de harnais (« agent harness »). Je le considère comme le manuel d'assemblage de l'usine.

Il définit les outils disponibles, les permissions, les étapes à respecter, le budget et les conditions d'arrêt. Il précise également quand l'agent doit solliciter une décision humaine.

Cette organisation fait émerger des chantiers d'ingénierie complémentaires :

- Le harnais : formaliser les règles d'exécution et de collaboration entre agents.
- La passerelle MCP : contrôler les interactions entre les agents et leurs outils.
- Les identités non humaines : attribuer des droits spécifiques, traçables et révocables aux agents.
- Le GraphRAG : structurer la connaissance et fournir aux agents le contexte nécessaire à leurs tâches.
- L'évaluation des agents : vérifier leur comportement et leur capacité à respecter les objectifs.
- Le FinOps : suivre la consommation de tokens et maîtriser les coûts d'exécution.

La cybersécurité intervient dès l'entrée de la chaîne. L'intégration et le déploiement continus restent essentiels à sa sortie, avec une attention particulière aux tests et aux vulnérabilités.

Lorsque j'emploie le terme d'usine, je pense notamment au principe d'arrêt de la chaîne chez Toyota. Une anomalie doit pouvoir interrompre la production et déclencher une intervention humaine.

Selon l'Octoverse de GitHub, les agents ont ouvert plus de 40 % des demandes de fusion en septembre 2026 [à vérifier].

Selon Gartner, 71 % des directions informatiques interrogées souhaitent déployer des agents [à vérifier]. Seulement 21 % disposent d'une gouvernance [à vérifier].

Cet écart pose un problème d'architecture et d'organisation. Il ne relève pas exclusivement des spécialistes historiques de l'intelligence artificielle.

## Des usines différentes selon les organisations

### Les petites structures

!vue[L'assistant connecté aux outils de l'entreprise](usine/small26)

Dans une petite structure, un assistant connecté aux applications existantes peut suffire pour couvrir de nombreux besoins.

Cette simplicité soulève rapidement des questions de gouvernance. Il faut notamment déterminer quels accès ont été accordés, par qui et pour quels usages.

### Les startups

!vue[Une équipe organisée autour d'une production agentique](usine/startup26)

Une startup peut concevoir directement son organisation autour d'un responsable produit et de développeurs spécialisés dans la construction avec les agents.

Contrairement aux entreprises établies, elle peut définir son cycle de développement d'emblée, sans transformer une organisation existante.

### Les entreprises de services

!vue[Les applications historiques et l'autonomie des métiers](usine/svc26)

Dans les services, je distingue les cœurs applicatifs historiques et les initiatives IA qui émergent dans les différentes lignes d'affaires.

Pour la direction informatique, le passage au développement piloté par les spécifications devient structurant. La formulation du besoin et des contraintes précède systématiquement l'exécution.

### Les entreprises manufacturières

!vue[Les plateformes agentiques face au shadow IT](usine/mfg26)

Chez les manufacturiers, l'IA du quotidien et le low-code prolongent une dynamique de shadow IT déjà présente dans les métiers.

Les solutions locales entrent régulièrement en concurrence avec les développements sur mesure. Leur multiplication crée de nouveaux besoins d'intégration, de sécurité et de gouvernance.

Je vois donc un rôle important pour les directions informatiques dans la construction de plateformes agentiques utilisables directement par les équipes métier.

## 2027 : une projection vers le monde physique

!vue[Illustration d'un manuel d'assemblage interactif](usine/mfg27)

Dans ma projection pour 2027, le manuel d'assemblage industriel devient lui-même un objet numérique manipulable.

La keynote en propose une illustration avec un panneau de voilure fictif. Un même référentiel pourrait alimenter une fiche d'assemblage, une représentation tridimensionnelle et un dispositif d'assistance à l'opérateur.

Dans les services, j'envisage également un rapprochement des interfaces et des données au sein d'un graphe sémantique.

Il s'agit de projections, pas de prévisions. Leur réalisation dépendra notamment des standards, de l'intégration aux systèmes existants et des exigences propres à chaque industrie.

## La fracture entre informatique et métier

!vue[La rupture dans le cycle de développement traditionnel](usine/brk)

Avec A2UI et les MCP Apps, une interface utilisateur peut être construite dynamiquement dans le contexte d'une interaction avec un agent.

J'y vois une rupture possible dans le cycle de développement. Certaines interfaces pourraient ne plus nécessiter un projet logiciel spécifique pour chaque nouveau besoin métier.

Cela ne supprime ni les applications historiques ni les responsabilités de la direction informatique. En revanche, cela modifie la frontière entre ce que l'informatique construit et ce que le métier peut réaliser directement.

!vue[La décision humaine à la jonction de l'informatique et du métier](usine/seg)

L'enjeu devient alors l'alignement des cœurs applicatifs, de l'autonomie métier et des interfaces générées par les agents.

Pour y parvenir, il faut formaliser la connaissance de l'entreprise : ses processus, ses données, ses règles et ses responsabilités.

C'est ce que j'aborderai dans le prochain article, consacré à l'ingénierie de la connaissance.

## Sources et statuts des chiffres

Les chiffres issus de sources indirectes restent à vérifier dans les publications originales. Les volumes d'activité personnelle ne constituent pas des mesures de productivité.

| Chiffre | Source | Statut |
| --- | --- | --- |
| Facteur 4,77 ; 114 dépôts | Indice d'activité personnel du 23 novembre 2026, agents inclus | Source |
| 3 541 commits en 2025 ; 37 116 au 22 novembre 2026 | Comptage personnel, agents inclus ; année 2026 incomplète | Source |
| Temps de revue multiplié par cinq [à vérifier] | Faros, rapport sur l'ingénierie du printemps 2026 | Source indirecte, non relue |
| Environ 110 modèles notables par an depuis 2023 | Epoch AI, relevé du 21 novembre 2026 | Source |
| Horizon de tâche doublant en 218, 150 puis 114 jours [à vérifier] | Calcul du dépôt de la keynote sur les données de METR ; écart avec les chiffres publiés | Source indirecte, non relue |
| Plus de 40 % des demandes de fusion en septembre 2026 [à vérifier] | GitHub, Octoverse du 28 octobre 2026 | Source indirecte, non relue |
| 71 % et 21 % [à vérifier] | Gartner, communiqué du 9 novembre 2026 | Source indirecte, non relue |

## Pour aller plus loin

Je propose l'offre de découverte SENT-tech à 3 000 $ CA, sur un cas concret de votre cycle de développement.
