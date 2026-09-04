# Spectral ruleset

A [Spectral](https://github.com/stoplightio/spectral) ruleset that mechanises the part of
[`<lang>/principles.md`](../../ja/principles.md) that a static linter can actually decide.

```
examples/spectral/
├── .spectral.yaml        # entry point: spectral:oas + core + cross-document
├── core.yaml             # 20 declarative rules — also runs under vacuum
├── cross-document.yaml   #  4 rules needing document-wide context (Spectral only)
├── functions/            #    their JavaScript implementations
└── fixtures/
    ├── violations.openapi.yaml  # every rule violated once, on purpose
    └── clean.openapi.yaml       # the same API, corrected — zero findings
```

## Run it

```bash
npx @stoplight/spectral-cli lint -r examples/spectral/.spectral.yaml 'openapi/**/*.yaml'
```

Single Go binary, no Node, `core.yaml` only:

```bash
vacuum lint -r examples/spectral/core.yaml openapi/openapi.yaml
```

Reproduce the fixture check — 35 findings covering all 24 rules, plus `info-contact` and
`oas3-unused-component` from `spectral:oas`:

```bash
npx @stoplight/spectral-cli lint -r examples/spectral/.spectral.yaml examples/spectral/fixtures/violations.openapi.yaml
```

Zero findings, exit 0:

```bash
npx @stoplight/spectral-cli lint --fail-severity=warn -r examples/spectral/.spectral.yaml examples/spectral/fixtures/clean.openapi.yaml
```

## What is and is not lintable

`principles.md` holds roughly 64 rules. They fall into four groups, and only the first two
belong in a linter.

| | | Where it lives |
|---|---|---|
| **A** | Decidable from a syntactic predicate | `core.yaml` (20 rules) |
| **B** | Needs several nodes compared against each other | `cross-document.yaml` (4 rules) |
| **C** | Needs two versions of the spec, or the server implementation | [oasdiff](https://github.com/oasdiff/oasdiff), a spec-regeneration diff in CI, a spell checker |
| **D** | Semantic judgement — concept boundaries, responsibility splits, whether the English is right | Human review, or the LLM reviewer in [`../github-actions/openapi-ai-review.yml`](../github-actions/openapi-ai-review.yml) |

Group D is the largest, and forcing it into rules produces false positives that teach people
to bend the spec to satisfy the linter. "Do not pack different concepts densely into a single
schema" has no honest proxy metric: a property-count threshold just pressures authors to add
a nesting level. Those stay review comments.

## Rules

`core.yaml` — declarative, portable:

| Rule | `principles.md` section | Severity |
|---|---|---|
| `timestamp-suffix-format` | Types and Formats | error |
| `date-suffix-format` | Types and Formats | error |
| `url-suffix-format` | Types and Formats | error |
| `count-property-integer` | Types and Formats | error |
| `no-nullable-query-parameter` | Nullability | error |
| `nullable-needs-description` | Nullability | error |
| `request-body-required-explicit` | Nullability | error |
| `property-casing` | Consistency | error |
| `no-negative-boolean` | Naming | error |
| `schema-name-no-http-verb` | Naming | error |
| `no-credentials-in-example` | Security and Authentication | error |
| `boolean-prefix` | Naming | warn |
| `schema-name-no-lineage` | Naming | warn |
| `no-ordinal-suffix` | Schema Structure and Reuse | warn |
| `no-ad-hoc-abbreviation` | Naming | warn |
| `plural-array-property` | Naming | warn |
| `no-ui-presentation-flag` | Conceptual Modeling and Responsibilities | warn |
| `enum-needs-description` | Intuitive Comprehensibility | warn |
| `operation-security-explicit` | Security and Authentication | warn |
| `header-parameter-must-be-ref` | Security and Authentication | warn |

`cross-document.yaml` — one JavaScript function each:

| Rule | What it compares | `principles.md` section |
|---|---|---|
| `consistent-property-type` | every declaration of the same property name, across the file | Consistency |
| `consistent-terminology` | identifier word stems across tags, paths, schemas, parameters, properties | Consistency / Intuitive Comprehensibility |
| `consistent-tag-per-path-prefix` | the tags used by operations sharing a first path segment | Consistency |
| `required-array-in-response` | array properties against their object's `required`, reachable from a response | Nullability |

### Severity policy

`principles.md` opens by saying the rules are principles, not absolutes, and that a deviation
should be argued in review. `error` is therefore reserved for rules with essentially no
legitimate counterexample; everything heuristic is `warn`. An exit code is a bad place to
hold an argument — that is what the PR comment is for.

Two rules need a decision before you turn them on:

- **`operation-security-explicit`** false-positives on every authenticated operation if you
  rely on a document-level `security` default. Disable it in that case, or drop the default.
- **`no-ui-presentation-flag`** is wrong for permission, action-capability and server-driven-UI
  specs, which `principles.md` names as the exception. Disable it for those.

`consistent-property-type` ships with an `ignore` list of deliberately generic names
(`type`, `value`, `data`, `status`, `name`, `id`). Extend it for your own spec.

## Adopting on an existing spec

Turning 24 rules on at once against a spec that predates them produces hundreds of findings
and the ruleset gets switched off within a week. Freeze what exists and fail only on new
violations — `vacuum lint --ignore-file`, or Redocly's ignore file.

`principles.md`'s cross-cutting rule ("treat any single comment on type/naming/format on the
assumption that there are multiple of the same kind") is the reason the frozen set should be
tracked as planned work per section rather than left permanently ignored: writing the rule
down *is* the cross-file propagation.

## Tool compatibility notes

Verified against `@stoplight/spectral-cli` 6.16.3 and `vacuum` 0.30.3. Given `core.yaml`, both
report the same 24 findings on `violations.openapi.yaml` — 12 error, 12 warning — and neither
reports anything on `clean.openapi.yaml`.

Two vacuum limitations shaped `core.yaml`, so keep them in mind if you extend it:

- vacuum does not interpolate `{{property}}` / `{{value}}` in `message`; it prints the
  placeholder literally. Messages here are therefore self-contained, and the offending name
  is read off the reported path.
- vacuum 0.30.3 rejects a `pattern` option string containing **more than one comma** with
  `'pattern' needs 'match' or 'notMatch' function options` — so `{10,}` and `{20,}` cannot
  both appear in one regex. Keep quantifiers comma-free (`{10}` is enough for an unanchored
  search).

vacuum does not run Spectral's JavaScript functions, so a vacuum pipeline gets `core.yaml`
only. If you need the `cross-document.yaml` rules there, port them to Go plugins.
