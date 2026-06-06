# OpenAPI Review Guidelines

[English](../README.md)

Principes indépendants du langage et de l'outillage pour la revue des modifications apportées
aux définitions OpenAPI (surface d'API / conception de schémas). Les règles expliquent *pourquoi*
un choix donné de nommage, de nullabilité, de typage, de structure ou de modélisation devrait
être signalé en revue — à un niveau d'abstraction qui ne dépend d'aucun langage de programmation,
générateur de code ou syntaxe YAML particulier.

Ce sont des **principes, et non des lois absolues.** Les écarts sont légitimes lorsqu'ils sont
justifiés par la compatibilité avec des données persistées ou des API externes,
ou par une raison métier établie — mais de tels écarts devraient être rendus explicites dans
la revue.

## Sujets traités

- **Nommage** — la clarté plutôt que la concision, pas d'abréviations ad hoc, pas de fuite
  d'éléments d'implémentation/d'historique, correspondance sémantique entre le nom et la valeur,
  anglais correct, préfixes booléens (`is`/`has`/`can`), tableaux au pluriel, noms de schémas
  fondés sur le concept.
- **Nullabilité** — distinguer l'*optionnel* (non `required`) du *nullable* ; ancrer le null
  dans un cas d'usage réel ; documenter la signification de null ; distinguer « zéro » de « absent ».
- **Types et formats** — types numériques/booléens plutôt que chaînes, compteurs entiers, types
  d'identifiants cohérents, date-heure RFC 3339 vs date, format `uri`, précision décimale.
- **Structure et réutilisation des schémas** — extraire les structures répétées vers des
  composants (SSOT), composition avec `allOf`, un schéma par concept contractuel,
  `oneOf`/`anyOf`/`discriminator`, éviter les champs dérivables.
- **Modélisation conceptuelle et responsabilité** — responsabilité unique par schéma, un seul
  axe de classification par énumération, séparation domaine vs présentation UI, calcul faisant
  autorité côté serveur, ne pas laisser fuiter des systèmes de codes externes.
- **Cohérence** — orthographe/casse/pluralisation uniformes à travers les tags, chemins,
  schémas, énumérations, propriétés ; description correspondant à l'implémentation ; pagination
  cohérente.
- **Compréhensibilité intuitive** — remplacer les nombres magiques par des énumérations, valeurs
  d'énumération auto-descriptives, énumérations ouvertes vs fermées pour la compatibilité
  ascendante, descriptions autonomes, suppression des champs morts.
- **Sécurité et authentification** — centraliser les en-têtes partagés en tant que paramètres
  réutilisables, séparer les webhooks de serveur à serveur, ancrer les schémas d'API externes
  dans le comportement réel.
- **Santé de la spécification** — source unique de vérité, spécifications validées, propagation
  des correctifs entre fichiers.

## Exemples

- [`examples/github-actions/openapi-ai-review.yml`](../examples/github-actions/openapi-ai-review.yml) —
  un workflow GitHub Actions minimal et paramétrable par langue qui examine le diff OpenAPI d'une PR
  au regard de ces règles et publie des commentaires en ligne. Voir [`examples/README.md`](../examples/README.md).

## Littérature associée

L'ensemble des règles a été recoupé avec les sources faisant autorité et largement référencées
ci-dessous, avec lesquelles il est globalement aligné :

### Officiel / spécification

- **OpenAPI Initiative — Best Practices** — design-first, source unique de vérité, gestion de
  versions, réutilisation des composants, tags. <https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — la spécification elle-même (y compris `oneOf`/`anyOf`/`allOf`,
  `discriminator`, `nullable`, formats). <https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — le vocabulaire de schémas sur lequel s'appuie OpenAPI. <https://json-schema.org/>

### Lignes directrices de conception d'API de l'industrie

- **Zalando RESTful API Guidelines** — la ligne directrice d'entreprise publique la plus
  complète ; nommage, gestion du null (règles 122–124), formats date-heure (169), énumérations
  extensibles (`x-extensible-enum`, 112), composition plutôt qu'héritage (173), champs communs
  (174), pagination (159–161). <http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — conception orientée ressources, vocabulaire
  cohérent, nommage des ressources. <https://google.aip.dev/> ·
  AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines** (Azure et Graph) — nommage des booléens, required vs nullable,
  règles de rupture de compatibilité pour les champs requis. <https://github.com/microsoft/api-guidelines>

### Références de praticiens

- **Speakeasy — Null in OpenAPI** — le problème des trois états optionnel-vs-nullable et son coût
  pour les SDK. <https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — énumérations ouvertes vs fermées, compatibilité ascendante.
  <https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — une collection sélectionnée de lignes directrices publiques de conception
  d'API. <https://apistylebook.com/>

### Sujets à consulter au-delà de cet ensemble de règles

Domaines que la littérature met en avant mais que cet ensemble de règles ne couvre actuellement
que de manière légère, et qu'il vaut la peine de consulter dans les sources ci-dessus le cas
échéant :

- Format d'erreur standardisé — **RFC 9457 / RFC 7807 (Problem Details)**.
- Forme de la pagination côté réponse (pagination par curseur, objets de pagination standard
  avec liens).
- Idempotence et verrouillage optimiste (`ETag` / `If-Match`).
- Formats de valeurs standard — ISO 4217 (devise), ISO 3166 (pays), ISO 639 (langue).
- Spécificités de la stratégie de versionnement d'API (chemin d'URL vs type de média vs en-tête).
- Gestion de `additionalProperties` / des maps et dictionnaires.

## Licence

[MIT](../LICENSE) © 2026 Kotaro Matsumoto
