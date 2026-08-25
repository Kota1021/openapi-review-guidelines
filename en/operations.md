# Spec Operations

Where the [principles](./principles.md) target the *contents* of the spec, this document targets *how the spec file is kept*.

The boundary is **whether a rule can point at a line in the diff**. Every principle can say "this choice on this line is wrong." The items here cannot — they involve work outside the spec: reading the implementation, running a tool, or editing the whole file.

This document is therefore **not a basis for line-anchored review comments**. It covers CI setup and how to apply a finding once it has been raised.

---

## Alignment with the Source of Truth

- **Guarantee consistency between the spec and the implementation.** Do not leave a state where the spec diverges from the actual server implementation (a stranded hand-edited snapshot, etc.). Whether code-first or design-first, keep the single source of truth and the distributed artifact in sync.
  - When the source of truth and the distributed artifact drift, a null-allowance specification that does not exist in the implementation can slip into the distributed spec. Reviewing the spec alone will not surface that drift.

- **Keep the spec in a valid state verified by an OpenAPI validator and the adopted toolset.** Do not distribute a syntactically broken specification; run validation before generation and distribution.
  - A syntax error can cause tool parsing or type generation to fail. This is not something a human review should catch; let CI reject it mechanically.

---

## Applying a Finding

- **Treat any single comment on type/naming/format on the assumption that "there are multiple of the same kind in various places", and fix it by propagating across the entire file.**
  - Individual fixes alone leave the convention fluctuation in place. A review points at one place; the fix reaches every occurrence of the same kind.
