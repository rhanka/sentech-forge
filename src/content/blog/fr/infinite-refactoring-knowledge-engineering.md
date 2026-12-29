---
id: infinite-refactoring-knowledge-engineering
icon: network
order: 8
date: 2026-12-15
readTime: 6 min de lecture
---

# Le refactoring infini : l’ingénierie de la connaissance

Le 27 novembre 2026, à la conférence /dev/mtl, un volet de ma keynote portait sur l'ingénierie de la connaissance.

Pourquoi aborder ce sujet devant des développeurs ? Parce que nos difficultés à autonomiser le développement préfigurent celles des entreprises dans leurs processus métier.

Un agent travaille à partir de la connaissance à laquelle il a accès. Or, dans une entreprise, une grande partie de cette connaissance reste implicite, dispersée entre les documents, les applications et les personnes.

Je représente cette problématique sous la forme du symbole de l'infini. D'un côté, la connaissance de l'entreprise. De l'autre, les processus qui permettent de fabriquer ses produits.

!vue[Le refactoring infini de la connaissance et des processus](connaissance/inf)

L'évolution des processus impose de revoir la connaissance qui les structure. Réciproquement, une meilleure formalisation de cette connaissance permet de repenser les processus.

Au croisement de ces boucles, je place le graphe de connaissance.

## Les marches de 2026

Le développement logiciel a connu une succession rapide de changements dans les capacités des agents IA.

Sur ma frise, le début d'année illustre l'ouverture d'extensions spécialisées aux activités métier, comme le juridique [à vérifier]. Le printemps renvoie à l'effet des nouveaux modèles sur les équilibres économiques.

Viennent ensuite des mécanismes de consolidation de la mémoire, décrits par certains éditeurs comme un rêve [à vérifier]. L'automne illustre la poursuite des tâches après la fermeture de l'interface [à vérifier].

!vue[Les évolutions successives des capacités des agents IA](connaissance/y26)

Cette frise reprend la chronologie présentée lors de ma keynote. La hauteur des marches ne correspond à aucune mesure de performance.

Ce qui m'intéresse ici est le décalage entre l'évolution des capacités techniques et celle des organisations.

Dans une grande entreprise, les responsabilités établies, les systèmes existants et les contraintes réglementaires freinent l'adaptation à ce rythme.

Comment intégrer cette évolution permanente dans une démarche d'architecture d'entreprise ?

## Redocumenter les processus pour identifier ce qui est délégable

Je prends l'exemple fictif d'un industriel aéronautique et de son processus de traitement des non-conformités.

Le premier travail consiste à redocumenter ce processus avec l'aide de l'IA, selon la notation BPMN (Business Process Model and Notation).

!vue[Un processus fictif de traitement des non-conformités](connaissance/bpmn)

L'enjeu dépasse la production d'un diagramme. Il faut confronter la documentation existante aux pratiques opérationnelles, identifier les responsabilités et expliciter les règles métier.

Cette représentation doit ensuite permettre de qualifier chaque activité selon sa capacité à être déléguée.

!vue[Qualification des tâches humaines et délégables](connaissance/bpmn2)

Dans mon illustration, 5 tâches sur 7 sont identifiées comme potentiellement délégables à un agent IA. La retouche physique de la pièce et la décision restent humaines.

Cette répartition ne constitue ni une mesure de productivité ni un objectif d'automatisation.

Pour qualifier une tâche, je chercherais notamment à déterminer :

- La connaissance nécessaire à son exécution.
- Les données et les applications auxquelles accéder.
- Les règles métier applicables.
- Les conséquences d'une erreur.
- Les conditions de validation humaine.
- Les droits accordés à l'agent.

La délégation devient ainsi une propriété explicite du processus. Elle peut évoluer avec les capacités techniques, mais aussi avec la maturité de l'organisation.

## Passer du processus au graphe de connaissance

À l'échelle d'une entreprise industrielle, l'analyse ne peut pas se limiter à des processus considérés indépendamment.

Pour représenter cette complexité, j'ai dessiné un ensemble fictif de 3 000 processus associés à la fabrication d'un avion. Il s'agit uniquement d'un ordre de grandeur imagé.

!vue[Une cartographie fictive des processus industriels et de leurs concepts](connaissance/field)

À côté de cette cartographie, je représente un graphe reliant les processus aux concepts métier qu'ils mobilisent.

Une non-conformité, par exemple, concerne potentiellement la qualité, l'ingénierie, la production et les relations avec les fournisseurs. La connaissance associée traverse les frontières organisationnelles.

Le graphe permet alors d'identifier des zones de refactoring. Elles correspondent à des ensembles de processus partageant des concepts, des données ou des dépendances.

!vue[Les zones de refactoring identifiées dans le graphe](connaissance/zones)

Je privilégierais une transformation progressive de ces zones plutôt qu'un programme d'automatisation découpé exclusivement selon l'organigramme.

Cela permet notamment de mutualiser le travail de formalisation des connaissances. Un agent intervenant dans un nouveau processus peut bénéficier des concepts déjà documentés ailleurs.

## Quelle transformation pour les équipes ?

La qualification des tâches délégables pose naturellement la question de l'évolution des postes et des responsabilités.

Dans la keynote, je compare des scénarios reposant sur les mêmes possibilités techniques, mais poursuivant des objectifs économiques différents.

!vue[Réduction des coûts ou croissance à effectif constant](connaissance/scen)

Le premier scénario consiste à maintenir le volume de production en réduisant les effectifs nécessaires. Le second consiste à conserver les équipes et à augmenter la capacité de production.

Les proportions représentées sont fictives. Elles n'ont aucune valeur statistique et ne constituent pas une prévision sur l'emploi industriel.

Je pense que le scénario de croissance sera généralement privilégié lorsque les perspectives économiques le permettent. C'est celui que je retiens pour poursuivre mon raisonnement.

!vue[L'intelligence artificielle au service de la croissance industrielle](connaissance/scenb)

Même à effectif constant, la transformation reste importante. Les collaborateurs doivent apprendre à déléguer, à contrôler les résultats et à travailler avec des collègues qui utilisent eux-mêmes des agents.

Cette évolution relève autant de l'organisation du travail que de l'architecture technique.

## Organiser la collaboration entre humains et agents

Reprenons notre processus de traitement des non-conformités.

Une personne de l'équipe qualité et une personne de l'équipe ingénierie collaborent. Chacune dispose de son propre agent IA.

!vue[Collaboration entre la qualité, l'ingénierie et leurs agents](connaissance/collab)

Des protocoles comme MCP et A2A apportent des éléments de réponse aux problématiques d'interconnexion. Ils ne définissent cependant pas l'organisation du travail entre des humains assistés par leurs agents.

C'est cette problématique qui m'a conduit à concevoir h2a, un cadre de coordination entre humains et agents.

Je souhaite pouvoir identifier le rôle de chaque intervenant, la contribution de son agent et les responsabilités associées au résultat produit.

Dès qu'un agent doit écrire dans une application métier, par exemple un MES (Manufacturing Execution System), une politique d'entreprise devient nécessaire.

Quelles opérations peut-il effectuer ? Sous quelle responsabilité ? Avec quelles exigences de sécurité, de traçabilité et de conformité ?

Dans un contexte aéronautique, la capacité technique à effectuer une opération ne suffit évidemment pas à en autoriser l'exécution.

La décision humaine doit également rester identifiable. Je souhaite conserver son contexte, les éléments qui l'ont motivée et la trace de son exécution.

## L'ontologie comme socle de l'architecture d'entreprise

Pour faire fonctionner cette organisation, il faut que les humains et leurs agents partagent une compréhension commune des concepts métier.

C'est le rôle de l'ontologie.

!vue[Les concepts et les relations d'une ontologie industrielle](connaissance/onto)

Dans mon exemple, elle décrit l'avion, ses sous-ensembles, ses pièces, les ordres de fabrication, les fournisseurs et les non-conformités.

Elle explicite également les relations entre ces concepts.

L'intérêt est de relier les différentes couches de l'architecture d'entreprise : le produit, les processus, les applications et les données.

!vue[De l'ontologie métier aux applications et aux processus industriels](connaissance/layers)

Une aile d'avion correspond à un article dans le PLM. Cet article est lié à une commande dans l'ERP et à un ordre de fabrication dans le MES.

L'ontologie permet de comprendre comment ces représentations se rapportent au même sous-ensemble physique.

Pour un agent, cette connaissance est déterminante. Elle lui permet de contextualiser les informations qu'il manipule sans devoir reconstruire systématiquement les relations entre les systèmes.

## De nouvelles responsabilités dans l'entreprise

Dans ma keynote, j'identifiais des fonctions d'architecture d'entreprise complémentaires.

!vue[Les fonctions d'architecture de la connaissance et de l'IA](connaissance/roles)

L'architecte d'entreprise spécialisé dans l'ontologie structure la connaissance métier. Il transforme progressivement les documents non structurés en graphes exploitables, avec l'aide des experts métier.

L'architecte d'entreprise spécialisé dans l'IA conçoit les environnements agentiques permettant d'exécuter et de transformer les processus. Il conçoit en particulier les mécanismes de délégation et de contrôle.

J'y ajoute ici une responsabilité opérationnelle : celle du responsable métier de la délégation.

Il qualifie les tâches délégables, définit les risques acceptables et valide les évolutions du processus. Cette responsabilité n'impose pas la création d'un nouveau poste.

Ces fonctions doivent travailler ensemble. La connaissance ne peut pas être maintenue indépendamment des usages opérationnels qui la font évoluer.

!vue[La connaissance et la délégation comme chantiers permanents](connaissance/fin)

C'est le sens du refactoring infini. Il ne s'agit pas de construire une cartographie définitive de l'entreprise, mais de développer sa capacité à se transformer continuellement.

Reste une compétence indispensable à cette transformation : savoir décider. Ce sera l'objet du prochain article.

## Sources et statuts des chiffres

| Chiffre | Source | Statut |
| --- | --- | --- |
| 5 tâches sur 7 délégables | Processus BPMN fictif, connaissance/bpmn2 | Illustration |
| 3 000 processus | Cartographie fictive, connaissance/field | Illustration |
| Parts de postes dans les scénarios | Dessin des vues connaissance/scen et connaissance/scenb, sans valeur statistique | Illustration |

Les comparaisons chiffrées des capacités des modèles et les estimations relatives aux tests d'intelligence ne sont pas reprises, faute de sources suffisamment établies.

## Pour aller plus loin

Pour structurer cette démarche dans votre organisation, je vous invite à découvrir l'offre d'architecture de SENT-tech et la solution Engram.
