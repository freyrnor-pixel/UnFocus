# Planning context from the old claude.ai project

Snapshot as of ~2026-10-13. Background only — the repo's own docs win where they disagree.

## Bank sync (Norway) — under evaluation, NOT decided

- Approach favoured: **read-only AIS-scope sync** via a Norwegian PSD2/Open Banking aggregator —
  candidates **Neonomics** and **Enable Banking**.
- Framing: a side-by-side **"real numbers preview"** next to the in-app budget figures, not a full
  merge of bank data into budgets (full merge judged higher-risk / more friction).
- Regulatory context: PSD2/EEA open banking, AIS scope, **180-day consent renewal**.
- **Blocker:** a `REBUILD_DECISIONS.md` entry is needed before any code, covering:
  data scope, consent UX, offline behaviour, lapsed-consent handling. Not drafted yet.
- Tension to resolve in that entry: the app is local-only / no backend (AGENTS.md); an
  aggregator needs network + credentials.

## Pet feature — full redesign, not a port

- Emoji/habitat approach.
- No negative states, no guilt mechanics (pet never gets sad/sick/hungry).
- Feeding is optional, discoverable delight only.
- Order: decision entry first, then implementation. (Check `REBUILD_DECISIONS.md` /
  `DECISIONS_OPEN.md` for whether this has since been recorded.)

## Open work as of the snapshot (verify against PROGRESS_LOG.md)

- `settings.tsx` sub-decisions: notification toggles, debug permission-test buttons.
- `SiteSwipeView` wiring into multiple screens.
- Notification scheduling ported across lib files and connected to the task store.
- Native build needed before permission tests; three native deps pending.
- Feedback store stub (used by the debug overlay) incomplete.
- Code-review findings, split into four sequenced Claude Code prompts:
  i18n key mismatch; tsc baseline not zero; ScreenHeader/BottomNav surfaceContext violation;
  invalid colour value in a template; silent in-memory/DB divergence in `useSettingsStore`;
  swallowed insert errors in `useSharedStore`; unchecked casts in row mappers; weak randomness
  in `peerAuth`; peer-id collision edge case in `lanTransport`.
- Later: full use-logic/intuitiveness review (hidden gestures, empty states, undocumented
  implicit decisions); APK build once native deps land.

## Ways of working

- Planning/review/prompt-writing happens in the claude.ai project; code changes in Claude Code.
- Prompts are small, self-contained, runnable without follow-up questions; explicit tsc check
  and PROGRESS_LOG append; no large context-file reads inside a session.
- No test-gating between sessions — the maintainer doesn't require device checks between steps
  (visual changes still use CLAUDE.md's verification card).
- Maintainer prefers: short and concrete, one good default instead of many options, make a
  reasonable assumption and state it rather than asking.

## History

- Started as **"Rota"** (tasks/shopping/budget, Personal/Work modes, receipt OCR, shame-free copy),
  rebuilt as **All-the-small-things**, then **UnFocus** (this repo; the old repo is retired).
- Earlier design work: self-evident UI (meaning through form/colour/motion, not text); `VOICE.md`
  ("Freyr" developer voice); split-view "I dag" timeline (forward schedule + collapsed past log);
  onboarding reduction; Energy chosen over Bonsai as motivation system; contrast/colour-blindness
  fixes; symptom-episode tracking; BubbleMenu later dropped (Decision 008 #5).
