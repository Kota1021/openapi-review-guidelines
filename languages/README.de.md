# OpenAPI Review Guidelines

[English](../README.md)

Sprach- und werkzeugunabhängige Prinzipien für die Review von Änderungen an OpenAPI-Definitionen
(API-Oberfläche / Schema-Design). Die Regeln beschreiben, *warum* eine bestimmte Wahl bei Benennung,
Nullbarkeit, Typisierung, Struktur oder Modellierung in der Review beanstandet werden sollte — auf einer
Abstraktionsebene, die nicht von einer bestimmten Programmiersprache, einem Codegenerator oder einer
YAML-Syntax abhängt.

Dies sind **Prinzipien, keine absoluten Gesetze.** Abweichungen sind legitim, wenn sie durch die
Kompatibilität mit persistierten Daten oder externen APIs oder durch einen etablierten
geschäftlichen Grund gerechtfertigt sind — doch solche Abweichungen sollten in der Review ausdrücklich
benannt werden.

## Behandelte Themen

- **Benennung** — Klarheit vor Kürze, keine willkürlichen Abkürzungen, kein Durchsickern von
  Implementierung/Historie, semantische Übereinstimmung von Name und Wert, korrektes Englisch, Boolean-Präfixe (`is`/`has`/`can`),
  Plural bei Arrays, konzeptbasierte Schemanamen.
- **Nullbarkeit** — Trennung von *optional* (nicht `required`) und *nullable*; Verankerung von Null
  in einem realen Anwendungsfall; Dokumentation der Bedeutung von Null; Unterscheidung zwischen „Null"  und „Fehlt".
- **Typen & Formate** — numerische/boolesche Typen statt Strings, Integer-Zähler, konsistente ID-Typen,
  RFC 3339 Date-Time vs. Date, `uri`-Format, Dezimalpräzision.
- **Schemastruktur & Wiederverwendung** — wiederkehrende Strukturen in Komponenten auslagern (SSOT),
  Komposition mit `allOf`, ein Schema pro vertraglichem Konzept, `oneOf`/`anyOf`/`discriminator`,
  Vermeidung ableitbarer Felder.
- **Konzeptionelle Modellierung & Verantwortlichkeit** — Single Responsibility pro Schema, eine
  Klassifikationsachse pro Enum, Trennung von Domäne und UI-Präsentation, autoritative Berechnung
  serverseitig, kein Durchsickern externer Code-Systeme.
- **Konsistenz** — einheitliche Schreibweise/Groß-/Kleinschreibung/Pluralisierung über Tags, Pfade, Schemas, Enums
  und Properties hinweg; Übereinstimmung der Beschreibung mit der Implementierung; konsistente Paginierung.
- **Intuitive Verständlichkeit** — Magic Numbers durch Enums ersetzen, selbstbeschreibende Enum-Werte,
  offene vs. geschlossene Enums für Vorwärtskompatibilität, selbsterklärende Beschreibungen,
  Entfernen toter Felder.
- **Sicherheit & Authentifizierung** — gemeinsame Header als wiederverwendbare Parameter zentralisieren,
  Server-zu-Server-Webhooks trennen, Schemas externer APIs im realen Verhalten verankern.
- **Spezifikationsgesundheit** — Single Source of Truth, validierte Spezifikationen, dateiübergreifende Übertragung von Korrekturen.

## Beispiele

- [`examples/github-actions/openapi-ai-review.yml`](../examples/github-actions/openapi-ai-review.yml) —
  ein minimaler, sprachparametrisierter GitHub Actions Workflow, der das OpenAPI-Diff eines PR
  anhand dieser Regeln überprüft und Inline-Kommentare hinterlässt. Siehe [`examples/README.md`](../examples/README.md).

## Verwandte Literatur

Der Regelsatz wurde mit den folgenden maßgeblichen und vielfach zitierten Quellen abgeglichen, mit denen
er weitgehend übereinstimmt:

### Offiziell / Spezifikation

- **OpenAPI Initiative — Best Practices** — Design-First, Single Source of Truth, Versionskontrolle,
  Wiederverwendung von Komponenten, Tags. <https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — die Spezifikation selbst (inkl. `oneOf`/`anyOf`/`allOf`, `discriminator`,
  `nullable`, Formate). <https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — das Schema-Vokabular, auf dem OpenAPI aufbaut. <https://json-schema.org/>

### Branchenrichtlinien für API-Design

- **Zalando RESTful API Guidelines** — die umfassendste öffentliche Unternehmensrichtlinie;
  Benennung, Null-Behandlung (Regeln 122–124), Date-Time-Formate (169), erweiterbare Enums
  (`x-extensible-enum`, 112), Komposition statt Vererbung (173), gemeinsame Felder (174),
  Paginierung (159–161). <http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — ressourcenorientiertes Design, konsistentes
  Vokabular, Ressourcenbenennung. <https://google.aip.dev/> ·
  AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines** (Azure & Graph) — Boolean-Benennung, required vs. nullable,
  Breaking-Change-Regeln für Pflichtfelder. <https://github.com/microsoft/api-guidelines>

### Referenzen aus der Praxis

- **Speakeasy — Null in OpenAPI** — das Drei-Zustands-Problem von optional vs. nullable und seine
  SDK-Kosten. <https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — offene vs. geschlossene Enums, Vorwärtskompatibilität.
  <https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — eine kuratierte Sammlung öffentlicher API-Design-Richtlinien.
  <https://apistylebook.com/>

### Themen, die über diesen Regelsatz hinaus beachtenswert sind

Bereiche, die in der Literatur betont werden, in diesem Regelsatz derzeit aber nur knapp behandelt
sind und die bei Bedarf in den oben genannten Quellen nachgeschlagen werden sollten:

- Standardisiertes Fehlerformat — **RFC 9457 / RFC 7807 (Problem Details)**.
- Form der Paginierung auf Antwortseite (Cursor-Paginierung, standardisierte Paging-Objekte mit Links).
- Idempotenz & optimistisches Sperren (`ETag` / `If-Match`).
- Standardwertformate — ISO 4217 (Währung), ISO 3166 (Land), ISO 639 (Sprache).
- Spezifika der API-Versionierungsstrategie (URL-Pfad vs. Media Type vs. Header).
- Umgang mit `additionalProperties` / Maps & Dictionaries.

## Lizenz

[MIT](../LICENSE) © 2026 Kotaro Matsumoto
