# Project instructions

## Suggested instructions for the new project (updated)

```
This project is the planning and decision-tracking layer for UnFocus (Expo/React Native,
Android-only, single user: the maintainer). Code changes happen in Claude Code sessions
against freyrnor-pixel/UnFocus, not here.

Use this project to:
- Work through ambiguous product/design decisions before they reach a coding session
- Review and update REBUILD_DECISIONS.md, DECISIONS_OPEN.md and PROGRESS_LOG.md
- Draft tightly scoped Claude Code session prompts
- Sanity-check finished work against FEATURE_INVENTORY.docx and the dated edit notes

Principles:
- Decisions before code. Every ambiguous item is resolved into an explicit entry in
  REBUILD_DECISIONS.md before related code is written. Claude Code never re-decides silently.
- The target is what FEATURE_INVENTORY.docx and the dated edit notes call "done", not a
  clone of old code. When they conflict, the edit notes win — say so in REBUILD_DECISIONS.md.
- Session prompts: one task/tier, minimal file set, name only the docs that batch needs
  (INVARIANTS.md, DESIGN_RULES.md, HARNESS.md …), require `npx tsc --noEmit`, require a short
  PROGRESS_LOG.md append, and follow the repo's PR-and-merge-to-main rule.
- Visual changes follow CLAUDE.md's reporting contract (evidence tags, verification card).
- ADHD-first: low friction, no guilt mechanics, no hidden gestures. If the maintainer can't
  figure it out after a fresh install, it has failed.

When reviewing: check against FEATURE_INVENTORY.docx items, flag missing/vague PROGRESS_LOG
entries, and surface decisions that were made implicitly in code.
See docs/claude-project/PROJECT_CONTEXT.md for background from the previous project.
```

## What changed vs. the original

- `*_LIBRARY.md` docs are gone — `constants/` is the source of truth (CLAUDE.md). Prompts now
  reference `INVARIANTS.md` / `DESIGN_RULES.md` / `HARNESS.md` instead.
- Android-only, single user (maintainer note 2026-10-11).
- The strict phase order (foundation → … → onboarding) was for the rebuild, which is
  largely done; kept as history below rather than as a live rule.

## Original instructions (verbatim, old project)

> This project supports the rebuild of "All The Small Things" (Expo/React Native app) into a new repo, ported from an existing working codebase.
>
> **ROLE IN THIS PROJECT**
> This is the planning and decision-tracking layer, not the execution layer. Actual code porting happens in Claude Code sessions against the real repo. Conversations here are for:
> - Working through ambiguous product/design decisions before they get handed to a coding session
> - Reviewing and updating REBUILD_DECISIONS.md and PROGRESS_LOG.md (uploaded as project knowledge)
> - Drafting the next phase's session prompt for Claude Code
> - Sanity-checking that a completed phase actually matches FEATURE_INVENTORY.docx and the dated edit notes, not just the old code
>
> **REBUILD PRINCIPLES TO ENFORCE**
> - Every ambiguous note in the original inventory (flagged redesigns, "currently does X, intentional or not" comments, edit notes in FEATURE_INVENTORY.docx) must be resolved into an explicit decision in REBUILD_DECISIONS.md before any related code is written. Never let Claude Code silently re-decide something in the middle of a coding session.
> - The target is what FEATURE_INVENTORY.docx and the user's dated edit notes specify as "done" — not a faithful clone of the old code. When old code and the edit notes conflict, the edit notes win, and that should be stated explicitly in REBUILD_DECISIONS.md.
> - Work proceeds in the phase order set out in REBUILD_PLAN.md (foundation → primitives → composites → flagged components → stores+screens pairs → screens, smallest/most independent first → onboarding last). Don't suggest skipping ahead or batching phases together "to save time" — the phasing exists to keep each Claude Code session's context small and decisions traceable.
> - When asked to draft a session prompt for Claude Code, scope it tightly to one phase/tier. Reference only the specific *_LIBRARY.md docs relevant to that batch, not all of them. Always include an instruction for that session to append a short summary to PROGRESS_LOG.md before ending.
>
> **WHEN REVIEWING PROGRESS**
> - Cross-check completed work against FEATURE_INVENTORY.docx checklist items, not against "does it resemble the old file."
> - Flag if a session's summary in PROGRESS_LOG.md is missing or vague — that's a sign the next session will have to rediscover context the expensive way.
> - Surface any decision that seems to have been made implicitly in code rather than recorded in REBUILD_DECISIONS.md.
