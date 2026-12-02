# docs/claude-project — handoff from the old claude.ai "UnFocus" project

Exported 2026-12-02 so a new claude.ai project can pick up where the old one left off.
The old project had **no uploaded docs** — everything it knew about the code came from syncing
this repo. What it held *outside* the repo is in this folder:

| file | what |
|---|---|
| `PROJECT_INSTRUCTIONS.md` | The old project's custom instructions, verbatim, plus notes on what is now stale |
| `PROJECT_CONTEXT.md` | Planning-layer context that never made it into the repo (bank sync evaluation, pet redesign spec, ways of working, project history) |

## For the new project

1. Sync this repo (`freyrnor-pixel/UnFocus`, branch `main`) as the knowledge source.
2. Paste the suggested instructions from `PROJECT_INSTRUCTIONS.md` into the project's custom instructions.
3. Treat `PROJECT_CONTEXT.md` as background, not current state. The repo's own docs
   (`PROGRESS_LOG.md`, `REBUILD_DECISIONS.md`, `DECISIONS_OPEN.md`, `INVARIANTS.md`) win
   wherever they disagree — this context dates from around 2026-10-13 and the repo has moved on.

Note: the old project's knowledge was over its size limit (≈2.8 MB of 2 MB), so it was
probably not seeing the whole repo. Consider excluding `visual-baselines/`, `docs/archive/`,
`assets/`, `package-lock.json` and `__tests__/` from the sync in the new project.
