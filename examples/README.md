# Examples

Ready-to-copy integrations that apply this repository's review rules.

## `github-actions/openapi-ai-review.yml`

A **minimal** GitHub Actions workflow that asks Claude to review the OpenAPI diff of a
pull request against the rules in `openapi-review-guidelines.<lang>.md` and post inline comments.

It is a **template** — copy it into your own repository and adjust the marked spots.

### Customize before use

| Where | What to change |
|---|---|
| `on.pull_request.branches` | Your integration branch (default `main`). |
| `on.pull_request.paths` | Glob matching where your spec lives (default `openapi/**/*.yaml`). |
| `env.DEFAULT_REVIEW_LANG` | Review language + rules file selector (default `en`). |
| `prompt` rules-file path | Path to the committed rules file in your repo. |
| `runs-on` | A runner label available to you. |
| `secrets.ANTHROPIC_API_KEY` | Register in your repo/org Secrets. |

### Multilingual

The workflow is language-parameterized rather than duplicated per language. The language
code selects **both** the rules file `openapi-review-guidelines.<lang>.md` **and** the language
Claude writes its review comments in.

- Set a repo-wide default via `env.DEFAULT_REVIEW_LANG`.
- Override per run via the `workflow_dispatch` `lang` input.

Supported codes (each must match a committed rules file): `en`, `ja`, `zh-Hans`, `zh-Hant`,
`ko`, `es`, `ru`, `fr`, `de`, `pt-BR`.

### Safety

The action runs **review-only**: `--allowedTools "Read,Grep,Glob,Bash(gh:*)"` — no file
edits and no arbitrary shell. It does **not** use `--dangerously-skip-permissions`.
