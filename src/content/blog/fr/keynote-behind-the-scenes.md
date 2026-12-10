---
id: keynote-behind-the-scenes
icon: Clapperboard
order: 10
date: 2026-12-15
readTime: 6 min de lecture
---

# Dans les coulisses : une keynote construite par des agents en six jours

Le 27 novembre 2026, j'ai présenté la keynote d'ouverture de /dev/mtl, à Montréal. Elle s'intitulait « Du code à la décision : les développeurs, éclaireurs de l'IA ? »

Les articles précédents de cette série en reprennent les thèmes, du code jusqu'à l'organisation des décisions.

Il me semblait intéressant de documenter également la fabrication de cette présentation. Elle constitue en elle-même un cas pratique des méthodes que je décris dans cette série.

J'ai donné l'intention, défini les contraintes, relu les résultats à l'écran et pris les décisions. Les agents ont assuré la construction, l'intégration et une grande partie des vérifications.

## Une présentation qui est devenue une application

Plutôt que de produire un ensemble de diapositives, j'ai fait construire une application web dédiée à la présentation.

Le résultat est accessible sur le [site de la keynote](https://dev-mtl-keynote-2026.sent-tech.ca).

La présentation comprend :

- Des contenus intégralement disponibles en français et en anglais.
- Un rendu classique et une salle immersive en 3D.
- Une narration synthétisée à partir de ma propre voix.
- Des animations synchronisées avec le texte et la narration.
- Des scénarios de présentation courts et longs.
- Un lecteur utilisable hors ligne et des exports PDF.
- Un système de pilotage à distance, avec prompteur et écran de projection.

La version publiée permet de parcourir les chapitres librement ou de suivre la narration. Une mention indique à l'écran lorsque la voix est synthétique.

Derrière cette interface se trouve un dépôt logiciel avec ses sources, ses outils d'édition, ses conventions et ses tests automatisés.

Ce n'est donc pas simplement un document généré par une IA. C'est un petit produit logiciel, avec des contraintes de maintenance, de cohérence et de livraison.

## Une session chef d'orchestre et ses sous-agents

J'ai organisé le développement autour d'une session Claude Code chargée d'orchestrer les travaux.

Cette session déléguait les tâches à des sous-agents Claude, principalement Fable 5.2 et Opus 5.5. Elle sollicitait également des modèles Gemini à travers des couloirs d'exécution nommés Carbon, Neon et Hydrogen, pilotés par mon outillage h2a.

L'intérêt de cette organisation est de ne pas avoir à suivre directement chaque chantier. La session chef d'orchestre dispose du contexte général et assure la convergence des travaux.

Mon intervention se situait principalement sur le résultat attendu, les arbitrages techniques et la validation visuelle.

Cette dernière reste importante. Un test automatisé peut vérifier le déclenchement d'une animation, mais il ne garantit pas sa pertinence pour expliquer un concept.

## Les conventions imposées aux agents

Le développement parallèle nécessite des règles communes. Pour cette présentation, j'ai notamment imposé les conventions suivantes :

- Un verrou partagé pour sérialiser les constructions et les vérifications.
- Une intégration continue conditionnelle, selon les fichiers modifiés depuis le dernier déploiement.
- Un environnement de construction limité à Node.js et aux binaires natifs.
- Des diapositives HTML autonomes, sans chargement de ressources depuis une autre origine à l'exécution.
- Une séparation stricte entre les sources publiques et le matériel privé.

Les enregistrements de référence de ma voix, notamment, restent hors du dépôt public.

Le site est construit séparément avant de remplacer la version précédente. La publication est conditionnée au succès des vérifications automatisées.

Ces conventions font partie du contexte de travail des agents. Je n'ai donc pas à les réintroduire systématiquement dans mes consignes.

## Ce que j'ai pu mesurer

### L'activité de développement

Le dépôt public compte 289 commits sur sa branche principale entre le 22 et le 27 novembre 2026, heure de Montréal.

Le README, rédigé le 27 novembre en après-midi, en annonçait 268. Les 21 autres ont été enregistrés plus tard le même jour.

Ces six jours correspondent à une fenêtre d'activité dans le dépôt, pas à une mesure exhaustive du temps de conception.

Le nombre de commits renseigne sur l'activité de construction. Il ne permet pas de mesurer directement la qualité du résultat, la productivité ou le temps humain économisé.

### La consommation de tokens

J'ai également exploité les transcriptions locales de Claude Code pour mesurer le volume de tokens consommés.

Le relevé du 27 novembre porte sur 103 fichiers, couvrant la session chef d'orchestre et ses sous-agents. Les messages ont été dédoublonnés par identifiant.

| Indicateur | Valeur |
|---|---:|
| Volume cumulé de tokens | 3,05 milliards |
| Part des lectures de cache | 97,5 % |
| Tokens de sortie générés | 10,7 millions |

La distinction entre les tokens cumulés et les tokens générés est importante. L'essentiel du volume correspond à des relectures de contexte déjà mis en cache.

Cette mesure reste partielle. Elle ne couvre ni les couloirs Gemini ni les appels à Mistral Voxtral pour la synthèse vocale.

Elle ne constitue donc pas un bilan économique complet du projet. Je ne dispose pas non plus d'une mesure comparative avec une réalisation sans agents.

## Les leçons que j'en retiens

### La voix est un chantier à part entière

Les premières narrations synthétiques présentaient des hésitations et des variations de timbre entre les chapitres.

Pour obtenir un résultat plus homogène, j'ai conservé une référence vocale unique. Les agents ont ensuite organisé la génération de prises candidates, leur retranscription et leur notation automatique.

Les passages insatisfaisants ont été régénérés phrase par phrase.

La qualité de la narration dépend ainsi autant du processus de sélection et de vérification que du modèle de synthèse vocale.

### Le texte doit piloter les animations

Modifier une phrase peut décaler l'ensemble des animations qui suivent.

J'ai fait intégrer des marqueurs directement dans les scripts de narration. Les temps de déclenchement sont recalculés à partir des repères temporels de la voix.

Les tests comparent ensuite les actions attendues avec le comportement effectif des diapositives.

Le texte devient ainsi une source exploitable par les outils de construction, plutôt qu'un document maintenu indépendamment de la présentation.

### Les rendus doivent partager leurs sources

La salle immersive représente une usine située sur un quai, sous la pluie de novembre. Mon avatar évolue dans le décor pendant la présentation.

Je ne souhaitais pas maintenir indépendamment les diapositives classiques et leur représentation dans cet environnement.

Les scènes immersives récupèrent donc leur disposition directement depuis les sources des diapositives, lors de la construction.

Cette approche réduit le risque de divergence lors des modifications. Elle facilite également les évolutions déléguées aux agents.

### Le parallélisme doit être organisé

Lorsque plusieurs agents travaillent dans le même dépôt, les opérations de construction et de validation deviennent des ressources partagées.

Le verrou de construction et la mise en file de l'intégration continue répondent à ce problème.

L'objectif n'est pas de paralléliser toutes les opérations. Il est de distinguer celles qui peuvent avancer indépendamment de celles qui nécessitent une coordination.

C'est un problème d'organisation du travail avant d'être un problème de capacité des modèles.

### Le sondage en direct : savoir renoncer

J'avais prévu un sondage interactif pendant la conférence, avec une restitution des résultats dans la présentation.

L'authentification reposait sur une adresse électronique vérifiée. Or, le fournisseur d'identité appliquait des limites de requêtes par adresse IP.

Dans une salle de conférence, les participants peuvent partager la même adresse IP publique.

Le simulateur de salle, qui pilotait de véritables navigateurs, a montré que les connexions simultanées attendues n'étaient pas réalistes dans ces conditions.

J'ai donc renoncé au sondage en direct. Son implémentation reste dans le dépôt à titre de retour d'expérience.

C'est précisément l'intérêt de tester les conditions d'exploitation, et pas uniquement les fonctionnalités.

## Conclusion

Cette keynote reflète concrètement ma pratique actuelle du développement avec des agents.

La difficulté se déplace progressivement de l'écriture du code vers la définition du résultat attendu, l'organisation des travaux et leur validation.

Le [dépôt public de la keynote](https://github.com/rhanka/dev-mtl-keynote-2026) permet d'examiner cette organisation. Le code est publié sous licence MIT, tandis que les contenus éditoriaux et les médias conservent leurs droits respectifs.

Le schéma des outils Sentropic, présenté dans l'article précédent, complète ce retour d'expérience.

## Sources et statuts des chiffres

| Chiffre | Source | Statut |
|---|---|---|
| 27 novembre 2026 | README du dépôt, date de la conférence | Source |
| Six jours, du 22 au 27 novembre 2026 | Historique Git du dépôt public | Mesuré |
| 289 commits du 22 au 27 novembre 2026 | Historique Git du dépôt public, branche main, heure de Montréal, recompté le 9 décembre 2026 | Mesuré |
| 268 commits annoncés le 27 novembre 2026 | Fichier README du dépôt, 27 novembre 2026 | Source |
| 103 fichiers de transcription | Relevé local Claude Code du 27 novembre 2026 | Source |
| 3,05 milliards de tokens | Même relevé | Source |
| 97,5 % de lectures de cache | Même relevé | Source |
| 10,7 millions de tokens générés | Même relevé | Source |

## Pour aller plus loin

Pour expérimenter cette organisation dans votre entreprise, je propose une offre de découverte SENT-tech sur un cas concret.
