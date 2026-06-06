# Lignes directrices de revue OpenAPI (principes de conception d'API / de schémas indépendants du langage)

Fondements des remarques formulées lors de la revue de modifications altérant une définition openapi. Ces principes sont énoncés à un niveau d'abstraction indépendant de tout langage de programmation, générateur de code ou syntaxe YAML particuliers. La délimitation des frontières conceptuelles et des responsabilités ne se juge pas sur la seule base de l'openapi : elle se vérifie à la fois du côté de l'implémentation serveur et de la réalité d'usage côté client.

Ces règles sont des principes, non des lois absolues. Elles peuvent être enfreintes pour des raisons de compatibilité avec des données persistées ou une API externe, ou pour des raisons métier établies. Toute modification qui s'en écarte doit en exposer explicitement la justification lors de la revue.

---

## Nommage

- **Privilégier la clarté sur la concision.** Plutôt qu'un nom court et ambigu, préférer un nom un peu plus verbeux mais dont le sens se saisit d'une seule lecture. Le coût cognitif que doit payer un lecteur dépourvu de connaissances de contexte pour le déchiffrer dépasse le gain obtenu par la réduction de la saisie.
  - Les règles de nommage suivantes (abréviations, préfixes, cohérence sémantique, etc.) sont des concrétisations de ce principe.

- **Ne pas créer d'abréviations.** En dehors des termes normalisés établis et des standards de l'industrie (URL, ID, JWT, QR, etc.), épeler les mots en entier sans les abréger, même au prix de la longueur. Ne pas employer dans les identifiants, chemins, noms d'en-têtes ou valeurs d'enum des abréviations propres au projet ou internes à l'entreprise (noms de plateformes cloud, noms de systèmes internes, fragments tels que `usr`/`txn`/`cfg`).
  - À l'ère de la complétion, le gain de saisie est quasi nul ; il ne reste que le coût de recherche inverse pour un intervenant sans connaissances de contexte et le risque de collision avec les termes standards de l'industrie.

- **Ne pas laisser fuir l'implémentation interne ou l'historique de développement à la surface de l'API.** Ne pas incruster comme termes dans les chemins ou noms de schémas le nom du cloud adopté, le nom du SDK adopté, le mode de communication ou un historique du type « version améliorée de l'UI » (par exemple, nommer `ArticleUiImproved`/`ArticleNew` une version remaniée d'`Article`). Choisir des termes génériques porteurs de sens, et exprimer les différences de génération par une stratégie de versioning explicite (`/v2` dans l'URL, type de média, en-tête, etc.).
  - Un nom fondé sur l'historique devient mensonger dès que l'implémentation change, et son sens échappe au lecteur qui ne connaît pas cette implémentation.

- **Faire concorder le nom avec le sens réel de la valeur.** Si le concept évoqué par le nom diverge de son contenu, renommer (ne pas appeler « ID » une valeur représentant un ordre de tri, ne pas appeler « catégorie » un identifiant, ne pas accoler un `Until` évoquant un instant à un seuil de comptage).
  - L'écart entre le nom et le sens est une cause directe de méprise sur la valeur côté consommateur.

- **Choisir un anglais correct.** Ne pas employer de verbes familiers pour les opérations REST (`see`→`view`). Éviter la traduction littérale d'anglicismes japonais (`appeal`（訴求）→`promotion`). Ne pas placer un adjectif à la position d'un nom (`Hashed`→`Hash`). Ne pas forger de noms booléens agrammaticaux (`isUse`→`isInUse`).
  - Un anglais maladroit obscurcit l'intention et induit en erreur.

- **Préfixer les booléens par le préfixe sémantiquement correct, en distinguant état, expérience, possession et capacité.** Choisir selon le sens : `is` (état ou attribut actuel) / `has` (possession, ou present perfect = expérience passée / fait accompli) / `can` (capacité). Pour un même concept, différencier selon l'axe (a-t-on accepté les conditions au moins une fois par le passé = `hasAccepted` ; l'utilisateur a-t-il accepté la dernière version des conditions = `isAgreementUpToDate`). L'état ON/OFF d'un réglage n'est pas une capacité ni une possibilité : utiliser `is` plutôt que `can` (`canPush`→`isPushNotificationEnabled`). Ne pas forcer tous les booléens en `is`.
  - Le préfixe permet de lire dans le nom à la fois la nature booléenne et l'axe (état ou expérience).

- **Ne laisser aucune marge de mauvaise lecture ou d'interprétation inverse dans les noms de booléens et d'enums.** Concrétiser les noms comme `disableAutoUpdate` (où `false` constitue une double négation difficile à lire) ou `isMarketingEmail` (ambigu entre « cet e-mail est-il un e-mail promotionnel » et « la réception d'e-mails promotionnels est-elle activée ») en `isAutoUpdateEnabled` / `isMarketingEmailSubscribed`.

- **Mettre au pluriel les noms de propriétés de type tableau.** Utiliser le pluriel naturel, et ne recourir à `~List`/`~Items` que pour les noms indénombrables ou les concepts dont le pluriel serait peu naturel.
  - Permettre de déterminer d'après le nom s'il s'agit d'un élément ou d'une collection.

- **Fonder les noms de schémas sur le nom de la ressource/du concept, et les uniformiser par un suffixe exprimant l'usage** (`Article`, `ArticleCreateRequest`, `…Response`, etc.). Ne pas graver le nom de la méthode HTTP elle-même dans le nom du type. L'identification de l'opération relève du côté `operationId`.
  - Un nommage fondé sur le concept permet de réutiliser une même expression pour plusieurs opérations, sans que les détails de transport ne fuient dans le nom du type.

---

## Nullabilité (non-required et acceptation de null)

- **Distinguer « peut être omis (non-required) » de « la valeur peut être null ».** Le caractère omissible (la clé peut ne pas être envoyée) s'exprime en n'incluant pas cette clé dans `required` de l'objet (pour un parameter, en mettant `required` à false). La possibilité que la valeur soit null est un concept distinct, à expliciter uniquement lorsqu'on l'autorise (OAS 3.0 : `nullable` ; 3.1 : inclure `null` dans le type). Ne pas confondre les deux et ne pas ajouter l'acceptation de null là où l'on veut seulement exprimer le caractère omissible (query parameter, etc.).
  - La confusion entre les deux engendre côté consommateur des types optionnels superflus ou un double unwrap. `default` est une annotation de sens et ne garantit pas la complétion automatique de la valeur.

- **Si l'on accepte null, le fonder sur un « cas d'usage où null survient réellement ».** Définir comme non-null les valeurs qui ne peuvent jamais valoir null (routes à authentification obligatoire, etc.). Ne pas accepter null à la légère « par marge de conception ».

- **Si l'on accepte null, en préciser le sens dans la description.** Fixer de façon univoque l'une des significations suivantes : non renseigné / non applicable / inconnu / hors périmètre de récupération / zéro élément. Définir en principe les champs enum comme non-null, le serveur complétant par une valeur par défaut.
  - Si le sens de null n'est pas défini, le client n'a d'autre choix que de décider de son propre chef (valeur par défaut provisoire), et la cohérence d'affichage n'est plus garantie par la spécification.

- **Permettre de distinguer « zéro élément » de « absence ».** Rendre les tableaux des réponses de lecture required (non omissibles) et renvoyer un tableau vide en l'absence d'éléments. Ne pas rendre ambigus « n'existe pas » et « valeur vide/0 » au moyen de balises vides ou de valeurs spéciales. Si l'absence porte un sens (réponse partielle, restriction de droits, field projection, etc.), préciser ce sens.
  - Confondre absence et vide contraint le client à un repli uniforme et fait passer sous silence les cas non récupérés ou anormaux.

- **Ne pas laisser au client l'ordre de repli des valeurs indispensables à l'affichage.** Soit le serveur les fixe et les renvoie en non-null, soit l'ordre déterminé est précisé dans la spécification.
  - Un ordre de repli non spécifié diverge de l'intention du serveur et décale l'affichage.

- **Pour les opérations d'écriture où le corps est obligatoire, expliciter ce caractère obligatoire.** Ne pas laisser un état où l'absence de spécification le ferait paraître facultatif.

---

## Types et formats

- **Si le sens est numérique, utiliser un type numérique ; s'il est booléen, un type boolean.** Ne pas mettre en chaîne de caractères un nombre, des coordonnées ou un montant. Ne pas substituer au booléen des chaînes `0/1` ou `'true'/'false'`.
  - On admettra toutefois une chaîne s'il existe une raison métier légitime de conserver la précision ou le nombre de chiffres exacts (nombre de décimales fixe pour des montants, conservation de valeurs au-delà de la plage des entiers sûrs, etc.). Un changement de type à la légère pouvant constituer une remarque infondée, en vérifier la justification.

- **Utiliser un type entier pour les compteurs et les comptages.** Ne pas employer un type numérique admettant les décimales.

- **Uniformiser les ID d'un même système de valeurs par un type et une représentation cohérents.** Ne pas créer une situation où un même ID est tantôt integer, tantôt string selon l'endroit. La politique propre au projet quant au type retenu relève non de ces principes mais du journal de décisions.
  - Un ID integer pouvant devenir une rupture de compatibilité lors d'une future extension du mode de numérotation, la chaîne est souvent plus sûre.

- **Doter les chaînes de date-heure d'un format, et uniformiser date-time sur RFC 3339 (le format date-time d'OpenAPI).** Pour un instant, date-time ; pour une valeur où la seule date suffit (date d'achat, date de sortie, date d'expiration), date. Aligner aussi le nommage sur `~At` (horodatage) / `~Date` (date). Ne traiter en exception, avec justification, que les endroits où l'usage d'un UNIX timestamp s'impose.
  - Une chaîne sans format est traitée comme une chaîne arbitraire : le client généré ne peut la manipuler comme date-heure de façon type-safe et se voit contraint à un parsing maison. Doter d'une heure une valeur ne portant qu'une date engendre des bugs dépendants du fuseau horaire (décalage à la veille, etc.).

- **Si l'on représente une heure par un entier, toujours préciser l'unité (secondes/millisecondes depuis l'epoch) dans la description.** Dans la mesure du possible, préférer une chaîne RFC 3339.
  - Ne pas savoir s'il s'agit de secondes/millisecondes ou d'un horodatage/d'un nombre de secondes écoulées conduit à des incidents d'implémentation.

- **Émettre et recevoir sans conversion les dates indépendantes du fuseau horaire (date choisie par l'utilisateur), et écrire la politique d'interprétation dans la description** (« envoyer telle quelle la date choisie par l'utilisateur sans tenir compte du TZ », etc.).

- **Doter du format `uri` les chaînes représentant un URI/URL.** Rejeter les valeurs invalides, y compris sur les chemins d'ingestion de données externes (le format n'étant qu'un indice d'interopérabilité, la validation contraignante doit être assurée côté implémentation).
  - Sans spécification de format, on ne peut détecter l'introduction d'URL invalides (préfixes mélangés, etc.), ce qui peut engendrer des coûts d'investigation.

- **Fixer de façon univoque le format des nombres (entier ou décimal).** Si la valeur réelle peut être décimale, en faire un type décimal et expliciter séparément la politique d'arrondi pour l'affichage (troncature/arrondi).
  - Sans format défini, l'entier/le décimal peut fluctuer entre spécification, exemple et réponse réelle.

---

## Structure et réutilisation des schémas

- **Extraire dans un schéma commun, puis référencer, toute structure identique se répétant.** Mettre en components, comme SSOT, les copies intégrales vers plusieurs schémas (groupes de liens par plateforme, groupes d'indicateurs de réglages de notification), les en-têtes communs écrits en dur sur tous les chemins (`x-client-type`, etc.) et la pagination commune.
  - Des copies dispersées entraînent des oublis de modification lors des changements. Sur le backend, ce qui provient d'une entité unique relève par essence d'un seul concept.

- **Pour des schémas similaires en grande partie communs mais partiellement divergents, extraire la partie commune dans un schéma distinct et la réutiliser par composition (`allOf`, etc.).** Si la divergence se réduit à un identifiant, envisager aussi une unification vers un nom de champ abstrait. `allOf` étant une composition de contraintes (AND) et non un héritage OO, concevoir de sorte que les contraintes de la partie commune et celles des dérivés ne se contredisent pas. Réutiliser sans nuire à la lisibilité du contrat.

- **Représenter par un seul schéma les concepts de sens contractuel identique.** Si la différence se limite à la présence ou non de certains champs, ne pas créer un schéma distinct et l'exprimer par des champs non-required (ex. : favori = article + `favoritedAt`). En revanche, si les conditions de présence obligatoire ou le sens diffèrent entre usage de création / mise à jour / publication, les séparer même s'ils se ressemblent. Juger de l'identité d'un concept principalement par le sens contractuel, le fait qu'ils proviennent en interne d'un même modèle de domaine ne servant que de fondement auxiliaire.
  - Le client n'a pas à détenir deux types synonymes, et les conversions redondantes disparaissent.

- **Exprimer les relations hiérarchiques par une structure imbriquée, et non par un suffixe de nom (`1st`/`2nd`).** Concevoir une forme qui résiste à l'ajout futur de niveaux. Doter les éléments faisant l'objet de référence, de mise à jour ou de synchronisation différentielle d'un id stable, et non seulement d'un nom d'affichage.
  - Une identification fondée sur le seul name fait d'un changement de nom d'affichage une rupture de compatibilité.

- **Si les formes de réponse sont multiples, l'expliciter par la structure.** Utiliser `oneOf` pour des variantes mutuellement exclusives, `anyOf` seulement lorsque plusieurs conditions peuvent être satisfaites simultanément, et adjoindre un `discriminator` lorsque la charge utile elle-même porte une propriété permettant de distinguer le type. Si la forme renvoyée varie selon les paramètres de requête, envisager aussi une expression par opération distincte, type de média distinct ou code de statut distinct.
  - `discriminator` est un mécanisme de distinction de type par la valeur d'une propriété de la charge utile et ne peut représenter la ramification selon les paramètres de requête elle-même. Si la ramification n'est pas structurée, la spécification ne permet pas de discerner quelle forme est renvoyée.

- **Ne pas ajouter de champ dédié pour une valeur dérivable ou un état exprimable par des champs existants.** Ne pas ajouter, mais exprimer à partir des données d'origine, le jugement d'archivage calculable depuis une date de fin, l'indicateur d'affichage exprimable par la présence ou non de `linkType`, ou la « suspension permanente » exprimable par un champ d'expiration existant.
  - Un champ redondant est source de non-MECE et de mauvais usage.

---

## Modélisation conceptuelle et responsabilités

- **Ne pas entasser des concepts différents dans un seul schéma.** Scinder par concept en objets imbriqués les informations de base produit, la garantie, les liens, les destinations de navigation, les notifications, etc., et resserrer les responsabilités.
  - Un objet aux responsabilités trop larges a des frontières floues et le consommateur peine à en extraire la partie nécessaire.

- **Ne pas fourrer plusieurs axes de classification dans un seul enum / champ.** Par exemple, ne pas mêler dans un seul `type` des valeurs relevant d'axes différents, comme `broadcast` (l'axe du public visé) et `urgent` (l'axe de l'importance). Ne pas non plus mélanger des valeurs de granularités différentes (termes génériques et noms propres).
  - Un enum aux axes mélangés ne fonde pas clairement ses relations d'exclusion, créant le risque de choisir une combinaison inexistante ou de mal le manipuler.

- **Faire concorder le concept exprimé par le nom avec les éléments qu'il englobe ou juxtapose.** Si un « résumé » englobe l'intégralité d'une liste détaillée, ajuster le nom à la réalité. Ne pas aligner sans discernement, au même rang, des valeurs d'axes différents comme un nombre total et un nombre de non-lus.

- **Une API de domaine pure ne porte pas d'indicateurs ni de libellés réservés à l'affichage UI.** L'API renvoie des données sémantiques (date de publication, présence ou non d'une URL de destination, présence ou non d'une liaison) et confie la décision d'affichage au client. Nommer aussi les états par le concept (`NOT_LINKED`/`DELETABLE`) et non par la représentation UI (`VISIBLE`). Font exception les jugements de droits, la possibilité d'agir (`isDeletable`, etc.) et les API destinées au server-driven UI.
  - Des indicateurs réservés à l'affichage comme `shouldShowNewBadge` / `shouldShowShareButton` violent la séparation des responsabilités et voient leur nom devenir obsolète lors d'un changement d'UI.

- **Éviter qu'un même champ soit modifiable par plusieurs chemins aux effets de bord différents.** Si un effet de bord (reconcile d'un abonnement externe, etc.) doit toujours accompagner l'écriture, concentrer le chemin d'écriture en un seul.
  - Si un seul des deux chemins effectue l'effet de bord, la valeur de l'indicateur diverge de l'état réel et impose au client une connaissance implicite.

- **Ne pas faire cumuler des préoccupations distinctes par un seul paramètre.** Par exemple, si une seule valeur cumule « envoyer ou non » et « l'intervalle de renvoi », on ne peut pas exprimer le maintien de l'intervalle tout en arrêtant l'envoi. Séparer en paramètres distincts les contrôles de rôles différents.
  - Le cumul engendre des réglages morts qui ne produisent pas l'effet voulu.

- **Placer côté serveur le calcul déterminant les états susceptibles de conflit, et ne renvoyer au client que le résultat.** Une conception où le client envoie la valeur actuelle pour l'écraser (last-write-wins) corrompt la valeur lors de mises à jour concurrentes par plusieurs clients. Effectuer les incréments de façon atomique côté serveur. Renvoyer le résultat d'un jugement qui ne s'obtiendrait que via une autre API sous la forme d'un champ de l'entité détenant les éléments de jugement (`isDeletable`, etc.), afin de réduire les allers-retours.

- **Ne pas exposer telles quelles au client les systèmes de codes ou clés mécaniques d'API externes.** Conserver de façon centralisée côté serveur le mappage entre libellé d'affichage et code, et autres, et renvoyer une réponse directement utilisable à l'affichage du type « ID, libellé, état de sélection ». Choisir le type selon la nature du choix : sélection unique pour un choix exclusif, représentation distincte pour un choix multiple.

- **Si l'on doit déterminer un attribut sémantique (classification d'appartenance, etc.) sur un élément pris isolément, inclure cet attribut dans la représentation de chaque élément.** Ne pas créer une structure où, après une récupération transversale aux classifications, on ne peut plus rattacher l'élément à sa classification (acceptable si la conception renvoie les éléments groupés par classification).

- **Répartir les validations client/serveur selon l'emplacement des éléments de jugement.** Boucler côté client les contrôles de forme (type de caractères, nombre de caractères) pour améliorer l'UX, et faire juger par le serveur les contrôles de validité requérant la consultation d'un référentiel. Le serveur garantit en dernier ressort l'intégrité des données.

---

## Cohérence

- **Aligner notation et singulier/pluriel des tags, chemins, noms de schémas, valeurs d'enum et noms de propriétés d'un même concept.** Ramener à un seul nom canonique les fluctuations comme `point`/`points`, `myitem`/`myItem`/`myItems`, `iconImageId`/`iconId`, `imgUrl`/`imageUrl`, `updatedAt`/`modifiedAt`.
  - Les fluctuations de notation d'un même concept accroissent la charge cognitive et induisent des méprises.

- **Aligner aussi le mode de représentation (type, encodage, format) d'un même concept.** Unifier dans un schéma commun les incohérences telles qu'un côté en string enum et l'autre en integer, ou un mélange de formats de date (`YYYYMMDD` vs `YYYY年MM月DD日`).

- **Aligner sur un même tag les opérations portant sur une même ressource.** Utiliser le tag pour un regroupement logique compréhensible par l'utilisateur, et veiller à ce que les opérations d'un même concept ne se dispersent pas dans des groupes différents.
  - Si une seule opération d'une même ressource porte un tag distinct, le regroupement diverge du concept tant dans la documentation que dans la génération de code.

- **Uniformiser dans tout le fichier les conventions de notation (casse, séparateurs) des noms d'en-têtes HTTP, des noms de propriétés et des valeurs d'enum.**

- **Faire concorder la description avec l'implémentation et les noms de paramètres.** Ne pas laisser subsister d'anciennes descriptions de condition (« uniquement si type=all », etc.) et les aligner sur le nom d'implémentation actuel. Si la distinction annoncée par la description (« destiné à tous / destiné à l'individu ») ne se concrétise pas par un filtre dans l'implémentation, soit implémenter la distinction, soit fusionner les valeurs.
  - L'écart entre contrat et implémentation pousse le client à implémenter provisoirement un cas combiné inexistant.

- **Ne pas laisser de résidus issus de fautes de frappe ou de copier-coller.** Corriger `descripton`, un title resté celui d'un autre endpoint, une description en « nom de … » alors qu'il s'agit d'un ID, etc.
  - Ces résidus se répercutent directement sur les noms de clés du code généré et deviennent des bugs difficiles à diagnostiquer.

- **Uniformiser le mode de pagination et les noms de paramètres dans l'ensemble des API.** Pour un mode offset, aligner sur un même nommage, un type entier et une contrainte de borne inférieure tels que `limit`/`offset`. En cas d'adoption d'un mode cursor ou autre, en uniformiser également le mode et le nommage.

---

## Facilité de compréhension intuitive

- **Transformer les nombres magiques et les valeurs au sens peu lisible en énumérations porteuses de sens.** Si le nom officiel n'est pas encore arrêté, suspendre la mise en enum jusqu'après confirmation de la spécification.
  - Un nombre brut (`accountType = 1/2`) impose au lecteur une recherche inverse à chaque fois.

- **Faire en sorte que chaque valeur d'enum soit lisible par son nom, et adjoindre une explication aux valeurs illisibles (`description` standard, ou, si nécessaire, vendor extension).** Clarifier aussi par le nom et l'explication les relations d'opposition, d'ordre ou d'état (antonymes comme `old`/`new`, rangs comme `entry`/`bronze`/`silver`/`gold`).
  - Une valeur d'enum constituée d'un nom propre ou d'une abréviation est incompréhensible sans connaissance de contexte.

- **N'utiliser `enum` que lorsque l'ensemble des valeurs peut être géré de façon fermée, et, une fois déclaré, énumérer toutes les valeurs valides possibles.** Ne pas se contenter d'un seul example. Si les valeurs sont amenées à croître ou si une origine externe laisse une marge d'extension, ne pas en faire un `enum` fermé mais un `string` accompagné de la description des valeurs connues, afin de préserver la compatibilité ascendante.

- **Mettre en enum les concepts dont le sens se perd dans le binaire.** Par exemple, représenter le mode de correspondance d'une recherche par `isFullMatch: bool` rend illisible, depuis le nom, le côté false (correspondance par préfixe). En faire un enum de stratégie du type `queryMatchMode: {exact, prefix}`, afin d'exprimer l'intention par le type et de se préparer à une extension future.

- **Faire en sorte que la description ait un sens en elle-même, en explicitant le sujet et l'objet du jugement.** Plutôt que « jugement de notification PUSH », écrire « la notification PUSH a-t-elle été envoyée (true : envoyée / false : non envoyée) », c'est-à-dire quoi, et ce que signifient true/false.

- **Pour un domaine complexe, ne pas masquer la complexité par le nommage mais la faire affleurer dans le nom afin qu'il se comprenne d'une seule lecture** (application de « la clarté sur la concision »). Compléter par la description l'orientation et le sujet que le nom ne peut exprimer entièrement (« notification reçue par le client », etc.).

- **Uniformiser l'orthographe des termes désignant un même concept** (ex. : ne pas créer d'incohérence entre `withdrawConfirmation` dans le chemin et `withdrawalConfirmation` dans le schéma).
  - Une légère différence d'orthographe entrave la reconnaissance de l'identité.

- **Supprimer les champs et paramètres inutilisés ou simplement repris lors d'un portage.** Ne pas laisser subsister ceux qui ne font que renvoyer toujours null, que le client reçoit sans les utiliser, qui sont saisis sans servir nulle part, ou qui dépendent d'une technologie abandonnée (valeur d'enum d'un service arrêté).
  - Un champ mort est source de mauvais usage et de confusion.

---

## Sécurité et authentification

- **Centraliser dans une définition de parameter réutilisable (`in: header`, `components/parameters`) les en-têtes de requête obligatoires communs à tous les endpoints, sans les répéter en dur dans chaque operation.** Pour les en-têtes de réponse, utiliser `components/headers`. N'exprimer par un security scheme que les en-têtes faisant office d'identifiant d'accès (clé d'API, etc.), et ne pas y placer des méta-en-têtes communs non authentifiants (cela diverge de la sémantique de la spécification).
  - Les groupes d'en-têtes communs régis par le « tout ou rien » doivent être référencés depuis chaque operation via un parameter réutilisable.

- **Délimiter une spec par utilisateur (audience) unique, et ne pas y mêler d'operations que cet utilisateur n'appelle jamais.** Par exemple, inclure dans une même spec un webhook server-to-server que le client n'appelle jamais fait pousser dans le client généré des méthodes dénuées de sens et impose des cas particuliers tels que `security: []`.

- **Rédiger les schémas issus d'API externes non pas d'après la définition reçue telle quelle, mais sur le fondement de leur concordance avec le comportement réel de l'API.** Vérifier l'absence de divergences de chemin, de format de réponse, de champ d'authentification obligatoire, de mode de hachage ou de nom de champ d'ID (la vérification de connectivité s'effectue côté implémentation et son résultat se répercute dans la spec).
  - Recopier telle quelle la définition reçue expose à une divergence entre la définition et la réalité.

- **Ne pas exposer au client des énumérations opaques propres à l'entreprise (codes de site, etc.), et les représenter par une abstraction porteuse de sens.**

---

## Santé de la spec

- **Garantir la cohérence entre la spec et l'implémentation.** Ne pas laisser subsister un état où la spec diverge de l'implémentation serveur réelle (instantané édité à la main resté en plan, etc.). Que l'approche soit code-first ou design-first, faire concorder l'unique source de vérité et l'artefact distribué.
  - Si la source de vérité et l'artefact distribué divergent, la spec distribuée peut comporter des spécifications d'acceptation de null absentes de l'implémentation.

- **Maintenir la spec dans un état valide, vérifié par un validateur OpenAPI et par l'ensemble des outils adoptés.** Ne pas distribuer une spécification syntaxiquement cassée, et la soumettre à validation avant génération et distribution.
  - Une erreur de syntaxe peut faire échouer le parsing ou la génération de types des outils.

---

## Démarche transversale

- **Traiter toute remarque ponctuelle de type/nommage/format en partant du principe que « des cas du même genre existent en plusieurs endroits », et corriger en l'étendant à tout le fichier.**
  - Une correction au cas par cas laisse subsister des fluctuations par rapport à la convention.

- **Ne pas réutiliser un nommage dont l'origine (nom de système externe, contexte historique) reste inconnue.** Saisir la réalité et le fondement du nommage, et renommer ce qui ne correspond pas à la réalité.

- **Vérifier que des ID de même nom renvoyés par des API/référentiels différents pointent bien vers un même système de valeurs (source de numérotation, format) avant de concevoir une logique présupposant leur appariement.** Si la source de numérotation diffère, prévoir une table de correspondance ou basculer vers une conception ne présupposant pas l'appariement.
