# Mission: AI code review & LLM-as-judge evals

## Why

Stay current on how teams review PRs with LLMs in 2026 — the tools, the trends (risk classifiers,
auto-approve for low-risk PRs), and the eval discipline behind them — so that as an AI-first
engineer at ClearOne (started 24 Aug 2026) I can tell hype from what works and try the good parts
on my own repos.

## Success looks like

- Name the 3 layers of the landscape (review bots, risk/approval classifiers, evals) and one real
  tool per layer, with its main failure mode.
- Run an LLM review on one of my own PRs and judge its comments as valid / noise.
- Build a tiny LLM-as-judge eval: a handful of labeled examples, a binary pass/fail judge, and an
  agreement check against my own labels.

## Constraints

- No concrete project yet — "stay current", so keep lessons short and practical.
- Short, graphical, bilingual lessons; primary sources only (vendor docs, Hamel Husain, Eugene Yan,
  Anthropic docs).
- Hands-on with what I already use: Claude Code, GitHub.

## Out of scope

- Training or fine-tuning a classifier/judge model.
- Rolling out a review bot team-wide at ClearOne (revisit if the mission changes).
- Vendor price comparisons.
