# OpenAPI Review Guidelines

**English** · [日本語](./README.ja.md)

Language- and tooling-agnostic principles for reviewing changes to OpenAPI definitions
(API surface / schema design). The rules describe *why* a given naming, nullability,
typing, structure, or modeling choice should be flagged in review — at an abstraction
level that does not depend on any specific programming language, code generator, or YAML
syntax.

These are **principles, not absolute laws.** Deviations are legitimate when justified by
compatibility with persisted data or external APIs, or by an established
business reason — but such deviations should be made explicit in the review.

## Languages

**Japanese (`ja/`) is the canonical source.** English (`en/`) is a translation kept for
easier reference in a public repository; `README.md` is English because it is GitHub's
default entry point. If the two ever disagree, `ja/` wins.

- 日本語（正本）: [`principles`](./ja/principles.md) · [`operations`](./ja/operations.md)
- English: [`principles`](./en/principles.md) · [`operations`](./en/operations.md)

> When editing the rules, change `ja/` first, then propagate the change to `en/` so the
> two stay in sync.

## Layout

```
openapi-review-guidelines/
├── ja/                            # Canonical (日本語)
│   ├── principles.md              #   Review criteria: the spec's contents
│   └── operations.md              #   Spec operations: CI, source of truth, applying findings
├── en/                            # English translation (same tree as ja/)
│   ├── principles.md
│   └── operations.md
└── examples/
    ├── README.md                  # How to adapt the workflow template
    └── github-actions/
        └── openapi-ai-review.yml  # Example CI workflow (LLM reviews a spec diff)
```

The same layout as its sibling repository
[code-review-guidelines](https://github.com/Kota1021/code-review-guidelines): `ja/` holds
the criteria, `en/` is the same tree translated, and `examples/` holds ready-to-copy CI
integrations.

The boundary between `principles` and `operations` is **whether a rule can point at a line
in the diff**. Every item in `principles` can say "this choice on this line is wrong", so it
can back an inline comment. `operations` covers the items that cannot (reading the
implementation, running a tool, editing the whole file), so it is not used as a basis for
review comments.

## Topics covered

- **Naming** — clarity over brevity, no ad-hoc abbreviations, no implementation/history
  leakage, name–value semantic match, correct English, boolean prefixes (`is`/`has`/`can`),
  plural arrays, concept-based schema names.
- **Nullability** — separating *optional* (non-`required`) from *nullable*; grounding null
  in a real use case; documenting the meaning of null; distinguishing "zero" from "absent".
- **Types & formats** — numeric/boolean types over strings, integer counters, consistent ID
  types, RFC 3339 date-time vs date, `uri` format, decimal precision.
- **Schema structure & reuse** — extract repeated structures to components (SSOT),
  composition with `allOf`, one schema per contractual concept, `oneOf`/`anyOf`/`discriminator`,
  avoiding derivable fields.
- **Conceptual modeling & responsibility** — single responsibility per schema, one
  classification axis per enum, domain vs UI-presentation separation, server-side
  authoritative computation, not leaking external code systems.
- **Consistency** — uniform spelling/case/pluralization across tags, paths, schemas, enums,
  properties; matching description to implementation; consistent pagination.
- **Intuitive understandability** — replacing magic numbers with enums, self-describing enum
  values, open vs closed enums for forward compatibility, self-contained descriptions,
  removing dead fields.
- **Security & auth** — centralizing shared headers as reusable parameters, separating
  server-to-server webhooks, grounding external-API schemas in real behavior.

## Examples

- [`examples/github-actions/openapi-ai-review.yml`](./examples/github-actions/openapi-ai-review.yml) —
  a minimal GitHub Actions workflow, parameterized by language (`en`/`ja`), that reviews a PR's OpenAPI diff
  against these rules and posts inline comments. See [`examples/README.md`](./examples/README.md).

## Related literature

The ruleset has been cross-checked against the following authoritative and widely-referenced
sources, with which it is broadly aligned:

### Official / specification

- **OpenAPI Initiative — Best Practices** — design-first, single source of truth, version
  control, component reuse, tags. <https://learn.openapis.org/best-practices.html>
- **OpenAPI Specification** — the spec itself (incl. `oneOf`/`anyOf`/`allOf`, `discriminator`,
  `nullable`, formats). <https://spec.openapis.org/> · <https://github.com/OAI/OpenAPI-Specification>
- **JSON Schema** — the schema vocabulary OpenAPI builds on. <https://json-schema.org/>

### Industry API design guidelines

- **Zalando RESTful API Guidelines** — the most comprehensive public corporate guideline;
  naming, null handling (rules 122–124), date-time formats (169), extensible enums
  (`x-extensible-enum`, 112), composition over inheritance (173), common fields (174),
  pagination (159–161). <http://opensource.zalando.com/restful-api-guidelines/>
- **Google API Improvement Proposals (AIP)** — resource-oriented design, consistent
  vocabulary, resource naming. <https://google.aip.dev/> ·
  AIP-121 / AIP-122 / AIP-190 · Cloud API Design Guide <https://cloud.google.com/apis/design>
- **Microsoft REST API Guidelines** (Azure & Graph) — boolean naming, required vs nullable,
  breaking-change rules for required fields. <https://github.com/microsoft/api-guidelines>

### Practitioner references

- **Speakeasy — Null in OpenAPI** — the optional-vs-nullable three-state problem and its SDK
  cost. <https://www.speakeasy.com/openapi/schemas/null>
- **Speakeasy — Enums in OpenAPI** — open vs closed enums, forward compatibility.
  <https://www.speakeasy.com/openapi/schemas/enums>
- **API Stylebook** — a curated collection of public API design guidelines.
  <https://apistylebook.com/>

### Topics worth consulting beyond this ruleset

Areas the literature emphasizes that this ruleset currently covers only lightly, and which
are worth consulting in the sources above when relevant:

- Standardized error format — **RFC 9457 / RFC 7807 (Problem Details)**.
- Response-side pagination shape (cursor pagination, standard paging objects with links).
- Idempotency & optimistic locking (`ETag` / `If-Match`).
- Standard value formats — ISO 4217 (currency), ISO 3166 (country), ISO 639 (language).
- API versioning strategy specifics (URL path vs media type vs header).
- `additionalProperties` / maps & dictionaries handling.

## License

[MIT](./LICENSE) © 2026 Kotaro Matsumoto
