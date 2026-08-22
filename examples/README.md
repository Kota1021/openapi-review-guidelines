# Examples

Ready-to-copy integrations that apply this repository's review rules.

## `github-actions/openapi-ai-review.yml`

A **minimal** GitHub Actions workflow that asks Claude to review the OpenAPI diff of a
pull request against the rules in `<lang>/principles.md` and post inline comments.

It is a **template** — copy it into your own repository and adjust the marked spots.

### Customize before use

| Where | What to change |
|---|---|
| `on.pull_request.branches` | Your integration branch (default `main`). |
| `on.pull_request.paths` | Glob matching where your spec lives (default `openapi/**/*.yaml`). |
| `env.DEFAULT_REVIEW_LANG` | Review language + rules file selector (default `en`). |
| `prompt` rules-file path | Path to the committed rules file in your repo. |
| `instruction_files` | The same rules paths, restored from base before the review runs. |
| `runs-on` | A runner label available to you. |
| `secrets.ANTHROPIC_API_KEY` | Register in your repo/org Secrets. |

### Review language

The workflow is language-parameterized rather than duplicated per language. The language
code selects **both** the rules file `<lang>/principles.md` **and** the language Claude
writes its review comments in.

- Set a repo-wide default via `env.DEFAULT_REVIEW_LANG`.
- Override per run via the `workflow_dispatch` `lang` input.

Supported codes (each must match a committed rules file): `en`, `ja`.

### Safety

- **Review-only tools**: `--allowedTools "Read,Grep,Glob,Bash(gh:*)"` — no file edits and no
  arbitrary shell. It does **not** use `--dangerously-skip-permissions`.
- **Instructions restored from base**: the workflow checks the rules file out of the base
  branch before reviewing, so a PR cannot rewrite the criteria it is judged by in the same
  PR. Keep `instruction_files` in sync with whatever the `prompt` tells the reviewer to read
  — a path missing from that list is a path a PR can edit for its own review.
- **Head read by SHA**: the checkout pins the PR's head commit rather than its branch name,
  so a push mid-run cannot swap what is reviewed.
- **Fork PRs**: with the API-key auth shown, secrets are not passed to PRs from forks, so the
  workflow triggers only for same-repo PRs. Gate fork PRs explicitly if you need them.
