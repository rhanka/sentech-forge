---
id: knowing-how-to-decide
icon: Scale
order: 9
date: 2026-12-15
readTime: 6 min de lecture
---

# Savoir décider : environ 5 000 décisions demandées par mes agents en 2026

Lors de ma keynote à /dev/mtl, le 27 novembre 2026, j'ai abordé l'évolution du métier de développeur.

L'autonomie des agents transforme progressivement mon quotidien. Je consacre moins de temps à écrire du code, mais davantage à organiser la connaissance, à évaluer les risques et à prendre des décisions.

Cette évolution pose une difficulté : comment conserver la maîtrise d'un produit quand les agents qui le construisent orientent aussi les décisions ?

## La décision cachée

Imaginez un président à qui ses conseillers soumettent des options. Il ne les lit pas et en choisit une, considérant que son rôle consiste à diriger plutôt qu'à lire des dossiers.

Cette scène caricaturale ressemble parfois à mon quotidien de développeur. Un agent me propose plusieurs options, recommande la première et attend ma validation. Pris dans d'autres activités, je valide sans nécessairement comprendre ce que cette réponse engage.

Le problème n'est pas seulement le manque de temps. La formulation de la question peut dissimuler une orientation technique ou produit que l'agent a déjà retenue.

Je découvre parfois cette orientation en testant le résultat. Il faut alors reprendre un développement pourtant conforme à la décision que j'avais validée.

## Rendre visible ce que je décide

Un exemple issu de mes propres développements concerne une interface de contrôle à distance de mon outil en ligne de commande.

Un agent me demande de contresigner un contrat technique. La question contient des identifiants, des références de révision et des empreintes numériques. La recommandation consiste à accepter le contrat.

Ce que cette présentation ne rend pas visible, c'est son incidence sur l'authentification des utilisateurs. En acceptant, je réintroduis une demande périodique de double authentification dans mon produit.

Derrière une validation technique se trouve donc une décision d'ergonomie et de sécurité.

!vue[La décision cachée et sa reformulation](decision/decide)

Pour illustrer une présentation plus explicite, je peux reconstruire les alternatives sous cette forme :

- A — Demander une authentification supplémentaire à intervalles réguliers.
- B — Valider chaque appareil lors de sa première utilisation.
- C — Renouveler l'authentification à chaque nouvelle session.
- D — Conditionner l'authentification supplémentaire à certaines opérations sensibles.

Cette grille est illustrative, et non une transcription exacte du dossier original.

Dans ce cas réel, j'ai retenu l'option B par défaut. J'ai demandé une configuration selon l'environnement et une mesure de sécurité complémentaire fondée sur le comportement des adresses IP.

Pour bien décider, j'ai besoin de comprendre l'enjeu, les alternatives et leurs conséquences. J'ai également besoin d'un créneau de concentration estimé à l'avance, sans sollicitation concurrente.

Je dois pouvoir trancher, demander des précisions, reporter la décision ou la déléguer. La recommandation du modèle ne doit pas supprimer ces possibilités.

## Combien de décisions dans mon quotidien ?

Pour préparer la conférence, j'ai analysé mes sessions de travail avec les agents depuis le début de l'année.

Mon comptage local, réalisé le 24 novembre 2026, détecte environ 5 000 demandes de décision.

Cela représente près de 19 demandes par jour travaillé. Sur les 84 derniers jours de la période étudiée, cette moyenne approche 45 demandes par jour travaillé.

Je considère comme travaillé un jour pendant lequel j'ai envoyé au moins un message à mes agents.

!vue[Les demandes de décision dans mes sessions de travail](decision/count)

Ce comptage repose sur des heuristiques appliquées aux transcriptions locales. Leur précision est estimée à 92 %, avec un rappel d'environ 70 %.

Certaines demandes détectées sont donc mal classées, tandis que d'autres échappent au comptage. Les données de janvier sont également absentes.

Je distingue les questions simples, auxquelles je réponds directement dans une session, des décisions nécessitant la lecture d'un dossier.

Les premières concernent principalement la construction et l'exploitation des logiciels. Les dossiers portent davantage sur les orientations de conception, qu'elles soient techniques ou fonctionnelles.

Le comptage identifie 81 dossiers, représentant environ 159 heures de décision estimées. Les décisions associées représentent 12 % des décisions comptées, mais 37 % du temps de décision estimé.

Autre résultat : lorsque l'agent recommande une option, je la retiens environ deux fois sur trois. Cette proportion constitue un plancher selon la méthode de comptage.

Il ne s'agit pas d'une mesure de la qualité des recommandations. Elle montre néanmoins que mon intervention ne se réduit pas à une validation systématique.

## De la décision à la construction

Une fois l'orientation retenue, je cherche à la formaliser pour qu'elle puisse être comprise et exécutée par d'autres agents.

Mon organisation repose sur une succession d'étapes :

- Formaliser la décision et ses contraintes.
- Rédiger une spécification.
- Construire un plan découpé en lots.
- Valider les étapes structurantes.
- Déléguer la construction et les vérifications.

!vue[De la décision à la spécification et au plan](decision/spec)

Cette démarche rejoint le développement piloté par les spécifications. La spécification constitue aussi une mémoire des arbitrages effectués, au-delà de la description du logiciel attendu.

L'exécution du plan est ensuite confiée à un chef d'orchestre. Il s'agit d'un programme qui coordonne les agents, suit leur progression et gère les blocages.

!vue[La construction déléguée aux agents](decision/build)

Je conserve les points de validation humaine. Lorsqu'un développement diverge, je cherche d'abord à comprendre si le problème vient du code, de la spécification ou de l'orientation initiale.

Corriger le code ne suffit pas lorsque la décision qui le structure doit être revue.

## Quelles décisions déléguer ?

Toutes les décisions ne justifient pas une intervention humaine.

Le Ticket a décrit une organisation distinguant les décisions réversibles des décisions irréversibles chez Doctolib [à vérifier]. J'étends ce principe à la délégation aux agents.

Un choix d'implémentation facilement réversible peut être délégué, dans un périmètre défini. Une modification engageant durablement le produit, les données ou la sécurité mérite une attention différente.

La réversibilité dépend aussi du contexte. Une modification locale peut être simple à annuler avant publication, mais coûteuse après son adoption par plusieurs applications.

Mon objectif est de formaliser ces distinctions dans les règles de fonctionnement des agents. Je veux éviter autant les validations opérationnelles inutiles que les décisions structurantes prises sans mon accord.

## Organiser la connaissance et les décisions

Cette organisation s'appuie sur un graphe de connaissances.

J'y représente mes dépôts, mes bibliothèques, mes spécifications, mes décisions, mes commits et les services utilisés. Les relations entre ces entités permettent de retrouver pourquoi une évolution existe et ce dont elle dépend.

!vue[Le graphe de connaissances de mon environnement de développement](delegation/graph)

Je rapproche cette approche d'une piste d'Andrej Karpathy sur les wikis entretenus par des modèles et la lisibilité de leurs productions. Ce rapprochement relève de ma propre lecture.

La connaissance doit pouvoir être entretenue par les agents, tandis que leurs propositions doivent rester compréhensibles par les humains.

!vue[Structurer la connaissance et rendre les décisions lisibles](delegation/two)

L'écriture technique contrôlée, inspirée notamment de l'aéronautique, constitue une piste. Les diagrammes permettent également de présenter des dépendances ou des conséquences difficiles à saisir dans un texte linéaire.

C'est dans cette logique que je développe les outils Sentropic.

- h2a coordonne les interactions entre les humains et les agents.
- Track conserve la trace des demandes et des décisions.
- Focus présente les dossiers de décision.
- Engram structure la mémoire sous forme de graphe, avec la provenance des connaissances.
- llm-mesh donne accès aux différents fournisseurs de modèles.

!schema[Les outils Sentropic](sentropic-tools)

Ces composants répondent à des besoins distincts. Je cherche à séparer la gestion de la connaissance, la prise de décision et l'exécution des travaux.

## Le développeur devient gestionnaire

À mesure que je délègue la construction, mon activité se rapproche du pilotage d'une usine logicielle.

!vue[Du développement au pilotage de l'usine logicielle](delegation/manage)

Les agents consomment des ressources : tokens, capacité de calcul, réseau et quotas auprès des fournisseurs. Ces ressources ne sont ni illimitées ni toujours disponibles au moment où j'en ai besoin.

!vue[Illustration de l'épuisement des ressources](delegation/dry)

Je dois donc organiser des budgets, des files d'attente et des priorités. Il faut arbitrer entre les développements à lancer, les revues à approfondir et les travaux qui peuvent attendre.

!vue[L'organisation des budgets et des priorités](delegation/org)

Une enquête du Boston Consulting Group indique que 47 % [à vérifier] des répondants gèrent davantage l'intelligence artificielle qu'ils n'exécutent eux-mêmes. Par ailleurs, 41 % [à vérifier] constatent une augmentation de leur charge mentale.

Je retrouve cette problématique dans mon activité. L'autonomie des agents ne réduit pas mécaniquement la charge cognitive si l'organisation des décisions ne suit pas.

Je considère désormais le temps de concentration humaine comme une ressource de mon usine, au même titre que ses capacités de calcul.

Savoir déléguer commence finalement par savoir ce que je souhaite conserver comme responsabilité.

## Sources et statuts des chiffres

| Chiffre | Source | Statut |
| --- | --- | --- |
| Environ 5 000 demandes détectées en 2026 | Comptage local du 24 novembre 2026, données de janvier absentes | Source |
| Près de 19 demandes par jour travaillé | Même comptage | Source |
| Environ 45 demandes par jour travaillé sur les 84 derniers jours | Même comptage, période récente | Source |
| Précision de 92 %, rappel d'environ 70 % | Note méthodologique du comptage local | Source |
| 81 dossiers, environ 159 heures | Même comptage, estimation du temps | Source |
| 12 % des décisions, 37 % du temps estimé | Même comptage | Source |
| Recommandation suivie environ deux fois sur trois | Même comptage, décisions distinctes avec recommandation et résultat enregistré ; proportion plancher | Source |
| 47 % [à vérifier] et 41 % [à vérifier] | Boston Consulting Group, enquête du 3 juin 2026 | Source indirecte, non relue |
| Distinction entre décisions réversibles et irréversibles chez Doctolib [à vérifier] | Le Ticket, 6 septembre 2026 ; j'étends ce principe aux agents | Source indirecte, non relue |

## Pour aller plus loin

Pour appliquer cette organisation entre humains et agents à votre projet, je propose chez SENT-tech une offre de premier produit. Les solutions h2a et Engram sont présentées sur le site.
