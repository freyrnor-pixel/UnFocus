/**
 * colors.ts — Decision 006 colour theme token layer
 *
 * Single named theme (Default) with complete light and dark palettes.
 * Token names are semantic, not color-based.
 *
 * Token list (closed set — both modes provide all of these):
 *   Surfaces: bg, surface, surfaceMuted, surfaceInset, rule
 *   Text: text, textMuted, textInverse
 *   Borders: border, borderStrong
 *   Accent: accent, accentSoft, accentInk
 *   Semantic state: good, goodSoft, bad, badSoft, warn, warnSoft
 *   Depth: shadow, overlay
 *   Hint card: hintBg, hintBorder, hintAccent
 *   Feature accents (per-screen hues — lib/screenColor.ts, REVIVED and live since the
 *     2026-08-05 card reset; they are the ONLY thing that colours a card/field/button EDGE.
 *     This line said "RETIRED 2026-07-31 addendum A.5, zero production consumers" until
 *     2026-08-10 — it had been stale for five days): featTask, featPlan,
 *     featHabit, featShop, featMeal, featBudget, featNote, featHealth, featScan
 *   Card identity hues (lib/domainColor.ts, drives the card badge; the pane's 5% wash was the
 *   other consumer until 2026-08-20, when a card became plain white glass —
 *     COLLAPSED from nine hues to FOUR on 2026-07-31 (addendum A.3), then RETUNED to FIVE
 *     neon categoricals on 2026-08-16 (maintainer brief §7, which also gave Notes a hue of
 *     its own), then RECALIBRATED onto a lightness ladder on 2026-08-17 — same five
 *     categories, same neon aesthetic, values re-picked so they survive greyscale and
 *     colour blindness; the nine token names all still exist and alias five values, see the
 *     card block below): cardTask, cardPlan, cardHabit,
 *     cardShop, cardMeal, cardBudget, cardNote, cardHealth, cardScan
 *   Priority ramp (reserved, unwired — no live UI/DB reads this yet): priorityHigh,
 *     priorityHighSoft, priorityMedium, priorityMediumSoft, priorityLow, priorityLowSoft
 *   Category palette (reserved, unwired — no live UI/DB reads this yet): categoryWork,
 *     categoryWorkSoft, categoryHealth, categoryHealthSoft, categoryHome, categoryHomeSoft,
 *     categoryPersonal, categoryPersonalSoft, categoryShared, categorySharedSoft
 *
 * Also exports IDENTITY_HUES / IDENTITY_NEUTRAL — the five card-identity hues + their declared
 * badge ink, which the nine card* token names alias onto. See the 2026-08-04 decision note
 * above `IDENTITY_NEUTRAL` for why this stays the ONLY live identity-hue system for CARDS
 * (DESIGN_COMPARISON/06 declined reviving feat* for card colour); the dark `feat*` octet is
 * aligned to the same five categoricals as of 2026-08-16 so a screen's wash and its badges
 * agree, which is a different job, not a second system. (The 5% pane wash itself is gone as of
 * 2026-08-20; the alignment still serves the badge, the nav tab and a primary key's halo.)
 *
 * Connections:
 *   Imports → constants/theme.ts (relLuminance only — the WCAG maths behind contrastRatio;
 *             this file held a byte-identical private copy of it, plus of hexToRgb, until
 *             2026-08-12. theme.ts imports nothing, so the edge is one-directional.)
 *   Used by → lib/useAppTheme.ts (which re-derives accentInk via contrastOn),
 *             lib/domainColor.ts (reads the card* tokens), lib/screenColor.ts (feat* tokens),
 *             lib/__tests__/colors.test.ts (the palette-wide contrast + identity-hue gate)
 *   Data    → pure constants (accentInk is re-derived downstream in useAppTheme)
 *
 * Edit notes:
 *   - `rule` is DECORATIVE ONLY and deliberately sits below the 3:1 control-boundary floor —
 *     read its doc comment on ThemePalette before using it anywhere. `border` keeps that job.
 *   - The five identity hues are mode-invariant and separate by **L\*** — a five-rung ladder
 *     ~7.6 apart (86.9 / 79.3 / 71.7 / 64.0 / 56.7), on top of the ΔE2000 ≥ 25 pairwise floor.
 *     The ladder was dropped in the 2026-08-16 neon pass and RESTORED on 2026-08-17 because
 *     the set had stopped surviving greyscale and deuteranopia; read the ⚠️ block above
 *     IDENTITY_HUES before moving any value, and DESIGN_RULES.md rule 11a for the rule.
 *   - Adding a colour token? Add it to the matching list in lib/__tests__/colors.test.ts in
 *     the same edit — a token in no list is a token nothing checks.
 *   - **`surface` was raised on 2026-08-26** (DESIGN_COMPARISON/19 phase 1, "the card
 *     surface" — the change that fixes "clouded"): dark `#1E1E1E` → `#2C2C2C`, light `#F9FBFE`
 *     → `#FDFEFF`. That first dark value broke four already-shipped WCAG guarantees measured
 *     against `surface` — `accent`, `bad`, `IDENTITY_HUES.notes` and the `dinner` meal hue all
 *     dropped under 4.5:1 — because nobody had checked the move against the CHROMATIC tokens,
 *     only against `bg`↔`surface`/`rule`↔`surface`/white `text`↔`surface`.
 *   - **Corrected the same day, same phase**: dark `surface` landed at **`#242424`** instead —
 *     enough lift for a real card boundary (`bg`↔`surface` 1.260 → 1.353:1) without breaking
 *     any chromatic floor. `surfaceGlass` is re-derived to match (alpha = 36/255 = 0.1412, since
 *     the ground is pure black); `surfaceGlassStrong`/`surfaceRaised` are re-derived in step so
 *     the overlay/nav tier stays lighter than the card (`__tests__/glassMaterial.test.ts` checks
 *     this ordering directly). `accent`, `bad`, `IDENTITY_HUES.shopping`, `IDENTITY_HUES.notes`
 *     and (in components/FoodTab.tsx) the `dinner`/`snack` meal hues were all lifted a small
 *     amount to clear 4.5:1 on the new surface — see each value's own comment below for the
 *     exact arithmetic, and lib/__tests__/colors.test.ts's `CHROMATIC_FLOOR` comment for why
 *     shopping/snack (not on anyone's list of "broken" hues) also had to move: lifting Notes
 *     (and dinner) into the identity/meal ladder's bottom rung leaves too little room for the
 *     `>=7 L*` step to its neighbour unless that neighbour lifts too.
 *   - **`lib/widgets/WidgetViews.tsx` and `lib/widgets/snapshot.ts` are kept in step** (hand
 *     copies, the widget-palette lesson in AGENTS.md) — `lib/widgets/__tests__/widgetPalette.test.ts`
 *     is what keeps them honest; it recomputes every widget colour from this file and
 *     `constants/theme.ts` rather than trusting either hand copy.
 */
import { relLuminance } from '@/constants/theme';

export type ThemeName = 'default';

/**
 * Complete palette for a single theme mode (light or dark).
 * Every token is required — TypeScript will error if any are missing.
 */
export interface ThemePalette {
  // ── Surfaces ─────────────────────────────────────────────────────────────
  bg: string;              // Page background (darkest in dark mode, lightest in light mode)
  surface: string;         // Card / elevated surface
  surfaceMuted: string;    // Sunken / secondary surface
  surfaceInset: string;    // Inset well (deepest surface)
  /**
   * DECORATIVE HAIRLINE ONLY — the full-width notepad row dividers drawn between rows
   * (components/PadSheet.tsx / components/PadRow.tsx). Added 2026-07-31 (addendum A.1),
   * splitting the two jobs `border` was doing at one value.
   *
   * ⚠️ NEVER use `rule` for a control boundary — not an input outline, not a card edge,
   * not a chip/button border, not a focus ring, not anything that tells you where a
   * tappable thing starts or stops. Those all stay on `border`, which keeps its value
   * and its WCAG 1.4.11 ≥3:1 role. `rule` is deliberately BELOW 3:1 (1.396:1 on surface
   * in light, 1.377:1 in dark) because a ruled line that shouts is exactly the thing the
   * notepad look was meant to stop; it separates rows, it does not identify a control.
   *
   * Consequence to know before "fixing" it: `rule` is auto-EXEMPT from every contrast
   * sweep in lib/__tests__/colors.test.ts that keys off the name `border`, so nothing
   * would catch a misuse — the only guard is this comment plus the explicit `rule`
   * assertions in that test. Migrating a consumer? Ask "does this line say where a
   * control is?" — yes → `border`, no → `rule`.
   *
   * Also known and deliberate: in LIGHT mode `rule` (#D3DBE6) and `surfaceInset`
   * (#D8E1EE, nudged 2026-08-09 — was #CDD9E7) sit within ~1.06:1 of each other. That is
   * harmless because they never co-occur — an inset well draws its own recessed fill and
   * never carries row rules — so do NOT "fix" it by pushing `rule` darker; that would drag
   * it toward the ≥3:1 border band it is defined to stay out of.
   */
  rule: string;

  // ── Glass (Tactile Glass, 2026-08-15) ────────────────────────────────────
  /**
   * The pane's REAL translucent fill — what `components/Surface.tsx` actually paints.
   * `surface` above is the same colour already COMPOSITED over the backdrop, and that
   * split is the whole reason WCAG stays testable under translucency: every contrast
   * assertion in lib/__tests__/colors.test.ts keeps measuring an opaque hex, and it is
   * a hex the compositor really produces, because the ground behind a card is known.
   *
   * ⚠️ The two must agree. Dark: `rgba(255,255,255,0.1412)` over `#000000` composites to
   * exactly `#242424` (36/255 = 0.1412 — the ground is pure black, so the composite is
   * literally `alpha × 255`). Light: `rgba(255,255,255,0.94)` over the backdrop's DARKEST
   * stop (`#e4ecfb` in components/ScreenBackground.tsx) gives `#FDFEFF` — worst case, so the
   * real pane is never darker than the value the tests check. Change one, re-derive the
   * other; `__tests__/glassMaterial.test.ts` asserts the composite, so they cannot silently
   * drift apart.
   *
   * ── Raised, 2026-08-26 (DESIGN_COMPARISON/19 phase 1) ──────────────────────────────────
   * Was `rgba(255,255,255,0.118)` → `#1E1E1E` dark, `rgba(255,255,255,0.78)` → `#F9FBFE`
   * light. `#1E1E1E` on a pure-black ground read as "clouded" — too little separation from
   * `bg` for a card to have a boundary of its own (`bg`↔`surface` was 1.260:1). The FIRST fix
   * tried was `#2C2C2C` (1.504:1) — and it broke four already-shipped WCAG floors measured
   * against `surface` (`accent`, `bad`, `IDENTITY_HUES.notes`, the `dinner` meal hue), because
   * nobody had checked the move against anything but `bg`↔`surface`, `rule`↔`surface` and white
   * `text`↔`surface`. **`#242424` is the corrected value**: `bg`↔`surface` 1.260 → 1.353:1 —
   * still a real boundary, just not the largest one reachable — with every chromatic floor
   * re-verified and the four broken hues lifted back over 4.5:1 (see each token's own comment).
   * Light moved by a much smaller PERCEIVED step — `#F9FBFE` → `#FDFEFF` is a 4/3/1-per-channel
   * shift, because light's surface was already close to its own ceiling (opaque white); the
   * alpha required to reach it (0.78 → 0.94) looks like the bigger jump but lands on a much
   * smaller visible move. Light was not touched by the `#2C2C2C` → `#242424` correction — none
   * of the four broken hues are light-mode values, and light's own ladder is unaffected.
   *
   * ⚠️ The dark alpha is set by the HALATION CEILING, not by taste. The brief asked for
   * 5–10% white; at 7% the pane is `#121212` and `text` measures 17.0:1 on it, over the
   * 16:1 ceiling DESIGN_RULES.md rule 10a defends (near-white text on a dark surface
   * blooms for astigmatic readers). At 14.12%, `text` on `surface` is 15.52:1 — inside that
   * ceiling with real room either side (7–17 per rule 10a), and lighter than the `#2C2C2C`
   * attempt's 13.97:1 would have been but darker than the original `#1E1E1E`'s 16.67:1.
   */
  surfaceGlass: string;
  /**
   * The overlay/nav tier — sheets, modals, the floating header, the bottom nav. Brighter
   * (more tint, less transparent) so a surface that floats ABOVE content reads as raised.
   * ⚠️ **This used to add "and the only places that mount a real `BlurView`". Nothing mounts
   * one — `expo-blur` left the app on 2026-09-07 and `__tests__/glassMaterial.test.ts` now
   * scans every `.tsx` for a mount.** These tiers are also the ones that do NOT transmit: an
   * `overlay`/`nav` pane has the app's own cards behind it, so it paints `surfaceRaised`
   * opaque (2026-08-18/08-20). See components/Surface.tsx's `surfaceContext` and `glassOn`.
   */
  surfaceGlassStrong: string;
  /**
   * `surfaceGlassStrong` already COMPOSITED over the backdrop — the same pairing
   * `surface`/`surfaceGlass` have one rung down, and what a sheet or modal actually paints.
   *
   * ⚠️ **An overlay pane is opaque, and that is a rule rather than a tuning** (2026-08-18,
   * maintainer: *"Cards that overlap other cards should never be translucent."*). A sheet is
   * the one surface in this app that is guaranteed to have the app's own cards behind it —
   * the chrome only ever has the backdrop behind it, since the 2026-08-18 clip window bounds
   * content at the header's and the nav's inner edges — so it is the one place frost stopped
   * reading as depth and started reading as a second card bleeding through the first.
   * `surfaceGlassStrong` is still the value it is DERIVED from, so the two cannot drift and
   * a sheet over empty backdrop looks exactly as it did; `__tests__/glassMaterial.test.ts`
   * asserts the composite the same way it asserts `surface`'s.
   *
   * This is also the reduce-transparency fallback for the `nav` tier, which used to fall back
   * to `surface` — a rung too dark for a surface whose frost reads a rung brighter.
   */
  surfaceRaised: string;

  // ── The pane's light (2026-09-15, the frosted-glass brief) ───────────────
  /**
   * **The six tokens below are the whole "why doesn't this look like glass" answer, and the
   * answer is that a flat fill cannot.** The maintainer, against a Home screenshot: *"I struggle
   * to see how this is supposed to look like frosted glass."* They were right, and nothing about
   * the card was broken — `surface` is ONE colour, so a card was a `#242424` rectangle with a
   * `#9A9AA6` hairline. A rectangle of one colour is a rectangle whatever the header above it
   * calls the material. Glass reads as glass because its surface is not uniform: it is brighter
   * where the light lands and darker where it falls away, and it has a specular line along the
   * lit edge. That is a GRADIENT and a RIM, and neither is expressible as a single token.
   *
   * So `surface` gains a pair — `glassTop`/`glassBottom`, the two ends of the ramp painted
   * across the pane — and the overlay/nav rung gains its own pair one step lighter. Both pairs
   * are **OPAQUE**, and that is the load-bearing word.
   *
   * ⚠️ **Opaque is not a compromise here, it is the 2026-09-14 ruling honoured.** The obvious
   * way to make a card look like glass is to let the lit backdrop through it, and this app tried
   * exactly that and measured why it cannot: a translucent pane over
   * `components/ParticleBackground.tsx`'s drifting dots means every dot that moves dirties the
   * backdrop AND every card showing it through, so the dirty region is the whole window at
   * 120Hz. Maintainer's own framing: *"Cards can look like glass, but can just cover whatever is
   * behind so it does not have to render how the particles or lights would look shining
   * through."* A baked gradient is that sentence implemented — the pane LOOKS lit without
   * SAMPLING anything behind it, so the compositor sees an opaque rect and the dirty region
   * stays in the gutters. See components/Surface.tsx for the paint, and note that this is also
   * why there is still no `BlurView`: a blur has to sample what is behind it by definition.
   *
   * ⚠️ **Both stops carry the contrast, not their average.** `text`, `textMuted` and `border`
   * now sit on a RANGE, so every ratio has to hold at BOTH ends — a mean that clears 4.5:1 is
   * worth nothing if the bottom stop is at 3.9:1 where the card's last row of text sits.
   * `__tests__/colors.test.ts` measures each stop separately for exactly that reason, and the
   * halation ceiling (rule 10a, 7–17:1) is what bounds `glassBottom` from below — a darker
   * bottom stop would look better and would bloom white text.
   */
  glassTop: string;
  /** The shaded end of a content card's ramp. See `glassTop`. */
  glassBottom: string;
  /**
   * The overlay/nav rung's lit stop — a sheet, modal, floating header or bottom bar.
   * Must stay lighter than `glassTop` or "raised" reads backwards; asserted in
   * `__tests__/glassMaterial.test.ts` the same way `surfaceRaised` > `surface` already is.
   */
  glassTopRaised: string;
  /** The overlay/nav rung's shaded stop. Must stay lighter than `glassBottom`. */
  glassBottomRaised: string;
  /**
   * The specular line along the pane's TOP edge — an inset shadow at zero blur, so it is a
   * 1.5px line rather than a glow, and costs no blur pass.
   *
   * ⚠️ **This is drawn as an inset `boxShadow`, NOT as a second border colour, and the
   * distinction is an Android rendering constraint rather than taste.** RN's `BorderDrawable`
   * only takes its antialiased `drawRoundRect` path when all four border COLOURS are equal;
   * give it a lit top and a shaded bottom and it falls back to `clipPath` + four filled quads,
   * which is not antialiased on a hardware canvas — the maintainer's *"borders look weird and
   * corners are clipped"* that cost this app its lit diagonal on 2026-09-15. An inset shadow is
   * drawn by the BACKGROUND drawable, which has no such restriction, so the rim comes back with
   * the smooth corners intact and all four borders stay one colour.
   */
  glassRim: string;
  /** The shaded counterpart along the pane's BOTTOM edge. Same inset-shadow mechanism. */
  glassWell: string;
  /**
   * The SHEEN — a soft specular hotspot thrown off the pane's top-left corner, painted as a
   * `radial-gradient` LAYER above the ramp (see `getGlassPane` in constants/theme.ts).
   *
   * ⚠️ **This is the 2026-09-18 answer to "make the cards look more like frosted or shiny
   * glass", and it is the piece the ramp alone could not give.** A linear ramp is a tonal
   * SHIFT across a face; every surface in the physical world has one, which is why the ramp
   * made cards read as lit without making them read as glass. What separates glass from matte
   * paper is a HOTSPOT: a bounded bright region where the light source reflects off the
   * surface rather than diffusing into it. That is a radial falloff anchored near a corner,
   * and it cannot be expressed as another stop on the 155° ramp — the ramp runs corner to
   * corner by construction, so anything added to it brightens a whole diagonal band.
   *
   * ⚠️ **It is white-with-alpha, and the pane is still OPAQUE.** The alpha composites against
   * the layer BELOW IT INSIDE THE SAME DRAWABLE — the ramp, whose stops are opaque hexes, over
   * `backgroundColor: fill` under that. Nothing samples the backdrop, so the 2026-09-14
   * particle ruling is untouched and the compositor still sees an opaque rect. Fade it to
   * `rgba(255,255,255,0)` and never to `transparent`: Android's shaders interpolate
   * non-premultiplied ARGB, so a `transparent` stop drags the ramp toward BLACK on its way out
   * and paints a grey smudge where a highlight should be. `fadeOut()` in constants/theme.ts is
   * what enforces that, and it is the reason these tokens are `rgba()` strings rather than a
   * hex plus an alpha number.
   */
  glassSheen: string;
  /**
   * The BLOOM — light diffusing a short way DOWN into the material from the lit top edge,
   * painted as a second `linear-gradient` layer between the sheen and the ramp.
   *
   * This is the "frosted" half of the brief where `glassSheen` is the "shiny" half. A polished
   * pane reflects light at its edge and stops; a FROSTED one scatters it, so the brightness
   * bleeds a few pixels into the face before it falls away. `glassRim` is the hairline the
   * light lands on and this is the short falloff under it — the two are one effect in two
   * pieces, and a rim without a bloom is what makes a card read as a drawn frame.
   *
   * Same opacity contract as `glassSheen` above: white-with-alpha over an opaque ramp, faded
   * to zero-alpha WHITE, never to `transparent`.
   */
  glassBloom: string;

  // ── Text ─────────────────────────────────────────────────────────────────
  text: string;            // Primary text (must be ≥ 4.5:1 contrast on bg AND surface)
  textMuted: string;       // Secondary text (must be ≥ 4.5:1 contrast on bg AND surface)
  textInverse: string;     // Text on coloured backgrounds

  // ── Borders ──────────────────────────────────────────────────────────────
  border: string;          // Primary border (lighter than surface in dark)
  borderStrong: string;    // Stronger border (lighter than border)

  // ── Accent ───────────────────────────────────────────────────────────────
  accent: string;          // Primary action / active state
  accentSoft: string;      // Accent tint for backgrounds
  accentInk: string;       // Text/icon colour on accent backgrounds

  // ── Semantic state ───────────────────────────────────────────────────────
  good: string;            // Success (chromatic)
  goodSoft: string;        // Success background
  bad: string;             // Error/destructive
  badSoft: string;         // Error background
  warn: string;            // Warning
  warnSoft: string;        // Warning background

  // ── Depth ────────────────────────────────────────────────────────────────
  shadow: string;          // Shadow colour (per-theme tint)
  overlay: string;         // Modal/sheet backdrop rgba

  // ── Hint card ────────────────────────────────────────────────────────────
  hintBg: string;          // Hint/explanation card background
  hintBorder: string;      // Hint card border
  hintAccent: string;      // Hint card accent

  // ── Feature accents (octet) ──────────────────────────────────────────────
  featTask: string;        // Task type bubble
  featPlan: string;        // Plan type bubble
  featHabit: string;       // Habit type bubble
  featShop: string;        // Shopping type bubble
  featMeal: string;        // Meal type bubble
  featBudget: string;      // Budget type bubble
  featNote: string;        // Note type bubble
  featHealth: string;      // Health type bubble
  featScan: string;        // Scan screen hue (violet) — per-screen color, no domain bubble
  /**
   * Home's screen hue — the app's own blue, and deliberately NOT on the identity ladder.
   *
   * Added 2026-09-01. `SCREEN_TOKEN.index` aliased `featTask` from the 5→3 merge onward, so Home
   * wore To-do's gold: the two tabs lit up in the same colour side by side, and every categorical
   * control on Home — the Energy tutorial button's halo most visibly — came out gold on a screen
   * whose whole point is that it is the neutral hub. Maintainer: *"Energy is blue, not yellow (to
   * keep in tune with apps Main color which is blue and light)"*, and separately *"no visual
   * distinction for Home vs the others"*.
   *
   * It is the accent verbatim rather than a new hue, which is the point: Home is not a category,
   * it is the app. That also makes it contrast-safe by construction — `accent` already clears AA
   * on `surface` and on `bg` in both modes, asserted in lib/__tests__/colors.test.ts.
   */
  featHome: string;

  // ── Card identity hues (FOUR values behind nine token names) ─────────────
  // Colours each CARD TYPE (lib/domainColor.ts), distinct from the feat* screen hues above; the
  // hue drives the CardAccent badge + header wash + the domain-coded card's edge. As of
  // 2026-07-31 (addendum A.3) there are only FOUR distinct values here — see IDENTITY_HUES
  // below for the values, the ownership map and the load-bearing L* constraint. The nine names
  // are kept so consumers keep compiling and the collapse is revertable in one edit.
  cardPlan: string;
  cardTask: string;
  cardHabit: string;
  cardHealth: string;
  cardMeal: string;
  cardShop: string;
  cardBudget: string;
  cardNote: string;
  cardScan: string;

  // ── Priority ramp (reserved — no live feature reads these yet) ────────────
  priorityHigh: string;
  priorityHighSoft: string;
  priorityMedium: string;
  priorityMediumSoft: string;
  priorityLow: string;
  priorityLowSoft: string;

  // ── Category palette (reserved — no live feature reads these yet) ────────
  categoryWork: string;
  categoryWorkSoft: string;
  categoryHealth: string;
  categoryHealthSoft: string;
  categoryHome: string;
  categoryHomeSoft: string;
  categoryPersonal: string;
  categoryPersonalSoft: string;
  categoryShared: string;
  categorySharedSoft: string;
}

export interface ThemeVariant {
  light: ThemePalette;
  dark: ThemePalette;
}

// ── Colour manipulation helpers ──────────────────────────────────────────────

/**
 * Calculate WCAG contrast ratio between two hex colours.
 * Returns a number ≥ 1; ≥ 4.5 is AA compliant for body text.
 */
export function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relLuminance(hex1);
  const l2 = relLuminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// ── Identity hues — FIVE neon categoricals on a LIGHTNESS LADDER (2026-08-17) ─
//
// History, because this table has been rewritten several times and the reasons matter:
// the system had NINE hues until 2026-07-31 (addendum A.3), which collapsed it to FOUR on the
// grounds that nobody learns nine colours at a 22px badge. The collapse stands — this is still
// "one hue per thing a person thinks of as a separate part of their life" — and so does the
// 2026-08-16 categorical brief, which took it to FIVE named neons and gave Notes an identity
// of its own. What changed on **2026-08-17** is the VALUES, not the count or the aesthetic;
// **2026-08-26** moved shopping and notes again, for a different reason — see the addendum
// after the table.
//
//   Rung  Hue      Value      L\*    Badge ink   Owns
//   1     To-do    #FFD700    86.9   DARK        tasks, plans, goals            (gold)
//   2     Habits   #05D9E8    79.3   DARK        habits                         (electric cyan)
//   3     Health   #FF8CB2    71.7   DARK        health entries, medicines, episodes (rose)
//   4     Shopping #24B451    64.7   DARK        shopping, food, catalogue, budget, scan (emerald)
//   5     Notes    #B660FF    57.6   DARK        notes                          (violet)
//
// Home still gets NO identity hue (IDENTITY_NEUTRAL below); Notes no longer shares that fate.
//
// ⚠️ **THE L\* LADDER IS BACK, AND IT IS THE THING TO READ BEFORE EDITING ANY VALUE.**
// The 2026-08-16 set was chosen for maximum neon and separated by hue and chroma ALONE, at
// L\* 81 / 79 / 56 / 89 / 59 — three hues inside 10 points of each other at the top. That was
// taken deliberately, as a stated trade ("full neon, drop the greyscale guarantee"), and it was
// **reversed on 2026-08-17** on a follow-up review: a deuteranope reading the app saw To-do's
// amber, Shopping's green and Health's rose collapse toward one another (worst pair simulated
// at ΔE2000 **11.8**), and a greyscale screenshot flattened To-do/Habits/Shopping into one
// band. Lightness is the only channel that survives greyscale, deuteranopia, protanopia and
// monochromacy at once, so it is the channel the categories are carried on.
//
// **The rungs are ~7.1–7.6 L\* apart and the ladder is not decoration — it is the accessibility
// guarantee.** Reordering two hues, or "harmonising" one toward its neighbour, deletes it.
//
// **The band is not a taste choice either — it is derived, and both ends are pinned:**
//   · BOTTOM. Every hue must clear WCAG AA 4.5:1 as a glyph on the dark glass card (`surface`),
//     which is a harder ground than `bg` (#000000), so clearing it clears both. That floor
//     moves with `surface` — see the 2026-08-26 addendum below for the current number.
//   · TOP, ~L\* 87. Above that, sRGB has no saturated amber left: the gold cusp is at L\* 87
//     and everything higher is a pale cream (at L\* 92 the best amber is C\* 34, a third of
//     what it is here). Pushing To-do higher buys ladder room by spending the neon.
//   · So the whole set lives in a band under 30 points wide, and 5 rungs is what fits at
//     ~7.1–7.6 apart. **A SIXTH identity hue does not fit.** If one is ever needed, that is a
//     conversation about the band, not a value to slot in between two rungs.
//
// **Every hue is on the sRGB gamut boundary at its assigned lightness**, which is what keeps
// this a neon/jewel set rather than a pastel one: none of them is desaturated to hit its rung,
// each is the most saturated colour that exists at that lightness in its family (C\* 43–93;
// cyan's 43 is not a compromise — 46 is the physical maximum for any cyan at L\* 79).
// Health's rose is the one that visibly moved on 2026-08-17 (`#FF2A6D` → `#FF8CB2`): a rose can
// only be deeply saturated below L\* 60, and rung 3 is above that. In exchange it stopped
// colliding with `bad` (a 1.1 L\* gap became 13.8 — see the 2026-08-26 addendum for why the
// number moved again).
//
// What the set still guarantees:
//   · pairwise ΔE2000 ≥ 25 (worst pair now Health/Notes at 26.36);
//   · every hue ≥ 4.5:1 on `surface` AND on `bg` in dark mode (worst 4.51:1 / 6.11:1);
//   · every dichromat-simulation floor (deutan ≥15, protan ≥12; worst pairs now Habits/Notes at
//     18.89 deutan and Habits/Health at 12.87 protan);
//   · the badge GLYPH is contrast-checked per hue, per mode, against the real composited plate
//     (`badgeGlyphFor`, `lib/domainColor.ts`), so no hue is ever drawn somewhere its
//     legibility is merely assumed.
// All are asserted in `lib/__tests__/colors.test.ts`, together with the ladder itself.
//
// All five take DARK ink: they are all bright, so `contrastOn()` picks the dark end for every
// one of them.
//
// ── 2026-08-26 addendum: shopping and notes moved, because `surface` did ──────────────────
// DESIGN_COMPARISON/19 phase 1 raised dark `surface` for a card-boundary fix and, on its first
// attempt (`#1E1E1E` → `#2C2C2C`), pushed the AA floor for a glyph on that card from L\* 55.4 to
// ~60.6 — past what the ladder's bottom rung (Notes, 56.7) could survive. The corrected surface
// value, `#242424`, needs L\* ≥ 57.5, still tighter than Notes' old value. Notes moved to
// `#B660FF` (L\* 57.589, 4.514:1 on the new surface) — the tightest margin in the set, and
// genuinely the floor: this is the deepest violet the new surface's AA requirement admits at
// the gamut boundary.
//
// Notes moving up by itself is not enough — it also has to stay ≥7 L\* below its neighbour
// (Shopping), and Shopping's un-moved value (`#0DB34A`, L\* 64.0) leaves only 6.4 L\* of room.
// So **Shopping moved too**, to `#24B451` (L\* 64.651, 5.708:1 on `surface`) — a ~4% reduction
// in chroma from `#0DB34A` (73.7 → 70.1), not a hue rotation, chosen to land in the narrow
// window that keeps BOTH of its own gaps ≥7 L\* (to Health above, 7.063; to Notes below,
// 7.062). Habits and Health did not need to move — their existing gaps (7.6, 7.6) had enough
// slack to absorb Shopping's small lift without themselves dropping under 7.
export const IDENTITY_HUES = {
  /**
   * Rung 1, L\* 86.9 — the brightest of the five. Tasks, plans, goals. Gold.
   *
   * `#FFC000` until 2026-08-17, at L\* 81.3, which sat 2 points from Habits' cyan and 7 BELOW
   * Shopping's green — above them in saturation and under them in lightness, which is exactly
   * the arrangement greyscale cannot show. It moves up the ladder rather than around the hue
   * wheel: at L\* 87 gold is still C\* 87, and it is the last rung where an amber is saturated
   * at all (at L\* 92 the best one left is C\* 34, a pale cream).
   */
  todo: { hue: '#FFD700', ink: '#1B2432' },
  /**
   * Rung 2, L\* 79.3 — electric cyan. Habits.
   *
   * The one value the 2026-08-17 ladder did NOT have to move: it already sat where rung 2 wants
   * it. Its C\* 43 is not a compromise — 46 is the physical maximum for any cyan at this
   * lightness, so this is on the gamut boundary like every other rung.
   */
  habits: { hue: '#05D9E8', ink: '#1B2432' },
  /**
   * Rung 3, L\* 71.7 — rose. Health entries, medicines, episodes.
   *
   * ⚠️ **The value that moved furthest on 2026-08-17 (`#FF2A6D` → `#FF8CB2`), and it is not a
   * fade.** A rose is only deeply saturated below L\* 60 — the red-magenta gamut cusp is down
   * there — so a mid-rung rose is necessarily lighter, and at C\* 48 this one is on the gamut
   * boundary for its lightness, same rule as the rest. Two quiet defects went with it:
   * `#FF2A6D` sat 1.1 L\* from the destructive token `bad`, and at 4.61:1 it was the rung with
   * no AA margin at all (now 7.13:1 against the `#242424` surface, re-verified 2026-08-26).
   *
   * Rotating it back toward magenta to buy chroma costs Notes: at h 350 the pair measures
   * ΔE2000 24.0 and fails the ≥25 separation floor outright.
   */
  health: { hue: '#FF8CB2', ink: '#1B2432' },
  /**
   * Rung 4, L\* 64.7 — emerald. Shopping, food, catalogue, budget, scan.
   *
   * 2026-08-17 deepened this from `#00FF85` (L\* 88.5, 9 points above Habits' cyan — a mint
   * green and a cyan read alike under deuteranopia) to a forest/emerald neon at L\* 64.0, `#0DB34A`.
   *
   * ── Retuned again 2026-08-26 (`#0DB34A` → `#24B451`), NOT because this hue failed AA — it
   * didn't — but because Notes, one rung below it, had to lift (see the addendum above this
   * block), and the two need ≥7 L\* between them. A ~4% chroma reduction along the same hue
   * (73.7 → 70.1) lands `#24B451` at L\* 64.651, the narrow window that keeps this rung's gaps
   * to BOTH neighbours ≥7 L\* (7.063 to Health, 7.062 to Notes). `lib/widgets/snapshot.ts`'s
   * `WIDGET_ACCENT.shop` and `constants/colors.ts`'s dark `featShop` mirror this value —
   * `lib/widgets/__tests__/widgetPalette.test.ts` checks the first, nothing checks the second
   * beyond the doc comment on `featShop` staying honest.
   */
  shopping: { hue: '#24B451', ink: '#1B2432' },
  /**
   * Rung 5, L\* 57.6 — violet. Notes. (Notes was IDENTITY_NEUTRAL until 2026-08-16.)
   *
   * ⚠️ **This is the floor of the whole system and it cannot go deeper.** 4.5:1 on the dark
   * glass card (`surface` #242424) needs L\* ≥ 57.5; this sits at 57.589 (4.514:1) — margin of
   * 0.014 in contrast, the tightest in the set, because it is genuinely the AA boundary at the
   * gamut edge for this hue family.
   *
   * ── Retuned 2026-08-26 (`#B45CFF` → `#B660FF`), FORCED by the `surface` correction to
   * `#242424` (see the addendum above this block) — this is not a stylistic choice. The old
   * value (`#B45CFF`, L\* 56.66) was already documented as "the DEEPEST violet AA allows" at
   * the OLD floor (L\* 55.4, `surface` #1E1E1E); the new floor is ~2.1 L\* higher, so the old
   * value now measures 4.373:1 and fails. A deeper violet than `#B660FF` is not available
   * without failing AA on this surface, full stop — this is the constrained end of the ladder.
   * At C\* 90.5 it is still the most saturated value in the set.
   */
  notes: { hue: '#B660FF', ink: '#1B2432' },
} as const;

/**
 * The absence of an identity hue, for the surfaces that deliberately have none.
 *
 * ⚠️ **Notes LEFT this on 2026-08-16** — the categorical brief gave it amethyst. Home is the
 * only holdout now, and Home has no `card*` token at all, so this constant currently has no
 * palette consumer. It is kept (and still contrast-tested) because "no colour assigned" is a
 * state the system should be able to express, and because reviving it is a one-line change.
 * A near-grey slate (C\* 8.6) — deliberately far below the five hues' chroma (43–87) so it
 * reads as absence rather than as a sixth, quieter identity. Do not saturate it.
 */
export const IDENTITY_NEUTRAL = '#6B7280';

// ── 2026-08-04 — "which colour system" decision (DESIGN_COMPARISON/06) ──────
// ⚠️ **HISTORY, NOT CURRENT STATE, on two counts (both superseded 2026-08-16).** Kept because
// the reasoning below is still the reason there is ONE card-identity system rather than two,
// which does still hold — but its two headline conclusions have since been overruled by the
// maintainer's categorical brief: the set is FIVE hues, not four, and Notes now HAS an identity
// hue (option (d), declined here, was effectively granted). The dark `feat*` octet is also
// aligned onto those five now, which is not the same as "reviving feat* for card colour" — the
// two systems still have separate jobs (screen wash vs card badge); they simply agree on the
// values in dark mode. Read IDENTITY_HUES' block above for what is true today.
// The design project's `HomeScreen.jsx` colours every card from a 9-hue `--c-feat-*` set
// (`lib/screenColor.ts`), where this app colours cards from the 4-hue `--c-card-*` set above.
// DECIDED: **keep the 4-hue card-identity system exactly as-is, everywhere (option (a)).**
// Declined (b)/(c) — moving cards fully or partly onto `feat*` — for a reason the task's own
// framing didn't have: `lib/screenColor.ts` and its entire consumption chain (the
// `ScreenColorContext` provider, `ScreenScaffold`'s `screenColor` prop, and every call site
// that used to read a `feat*` token) were already fully retired on 2026-07-31 (addendum A.5,
// *before* this task ran) — see that file's own header. It has **zero production consumers**
// today; the `feat*` tokens survive only as dormant, contrast-tested values. Reviving it to
// colour cards would be un-deleting a system that was retired for a stated, specific reason —
// "two different systems were competing for the same 2.5px bevel; the screen-hue term lost" —
// not a small plumbing step, and not this task's call to make alone. (Rule 12's "Open conflict
// #5" in `DESIGN_RULES.md`/`DESIGN_RULES_AUDIT.md` still describes `screenColor.ts` as live and
// disagreeing with `domainColor.ts` on-screen; that description is now stale and was corrected
// the same day this note was added.)
// Declined (d) — a Notes identity hue — for the same shape of reason: `cardNote` is
// `IDENTITY_NEUTRAL` on purpose (A.3: "Home and Notes get NO identity hue" — they are not one
// of the four things the collapse judged "a person actually thinks of as a separate part of
// their life"). Giving Notes a fifth hue reopens A.3's "four, not five" the same way (b)/(c)
// reopen A.5, and nobody asked for it today — the maintainer's actual complaint (below) was
// about Habits and Recurring, not Notes.
//
// **Named complaint (maintainer, 2026-08-04): "the current color scheme is not pleasing, like
// the one for recurring and habits."** Two different findings, two different-sized fixes:
//   - **Habits** (`IDENTITY_HUES.habits`) is **FIXED — `#1F7A2E` → `#218432`, shipped
//     2026-08-04.** It WAS the outlier the task flagged: darker and more saturated (L* 44.81)
//     than `todo`/`health`, and one of the four mutually-constrained, mode-invariant, CI-pinned
//     values (`lib/__tests__/colors.test.ts` asserts its exact L*, its ΔE2000 from every other
//     hue, and Shopping's ≥15 L* gap from it). The same-day task DECLINED to apply it —
//     "lightening it touches a shared system used by every card in the app and requires
//     re-pinning those exact test constants, too large a blast radius" — and recorded the
//     candidate instead. **The maintainer overruled that decline: when the design system
//     conflicts with a decision already recorded in the repo's docs, the design system wins.**
//     The blast radius turned out to be exactly what the note predicted and no more: this
//     value, `DOCUMENTED_LSTAR.habits` in `colors.test.ts`, and prose.
//     The move is a lift along the SAME hue — Lab hue angle 141.971° → 142.022°, a 0.05°
//     shift, i.e. it is the same green. **Correcting the recorded claim: chroma is NOT
//     untouched** — C* rises 54.38 → 57.87 with the lightness, which is why it doesn't read as
//     washed out; "chroma unchanged" in the original note was wrong about the number while
//     right about the effect. Re-verified numbers, all computed with `colors.test.ts`'s own
//     inline Lab/CIEDE2000 math:
//       L* 44.811 → 48.329 · C* 54.381 → 57.875 · ΔE2000(old, new) 3.55
//       white badge ink 5.410:1 → **4.761:1** on the fill and 7.021:1 → **6.478:1** on the
//         gradient's darker second stop (`#1F644E` → `#206A51`) — both still clear the 4.5/3
//         floors `colors.test.ts` checks, and `contrastOn()` still picks white, but note the
//         fill margin narrowed to 0.26 over AA. A further lightening of this hue would break
//         the declared-ink assertion; this is as bright as `#FFFFFF` ink allows.
//       ΔE2000 vs `todo` 51.04 → 52.23 · vs `health` 61.70 → 63.14 · vs `shopping` 40.23 →
//         38.69 (all ≫ the 25 floor)
//       L* gap to `shopping` (70.65) 25.84 → **22.33** (≫ the 15 floor two tests key off)
//       L* gap to `health` (44.33) 0.48 → 4.00 — a side effect, not the goal; those two still
//         separate by hue, not lightness.
//   - **Recurring** (`app/(tabs)/plans.tsx`'s `repeatingHue`) is FIXED here. It resolves through
//     `getDomainColor(theme, 'meal')` — a domain the section has no real identity in, borrowed
//     purely so it wouldn't look like Whenever's blue (see that file's inline note, pre-dating
//     A.3). Since the 2026-07-31 collapse, `cardMeal` silently aliases onto `cardShop`'s exact
//     gold (`#D9A441`) — so "Recurring" had been rendering in the literal Shopping-tab colour
//     for four days with nobody having chosen that. That's the real defect the maintainer's
//     "not pleasing" flagged, not the gold hue itself. Fixed by borrowing `health` (`#A84A60`,
//     rose) instead — the one card-identity hue nothing else on the Plans/Home screens already
//     uses, so it costs no other surface its distinctiveness, and a zero-new-token, one-file
//     change (no palette value touched, no CI-pinned constant to re-derive).
//
// Full numbers, screenshots-not-taken rationale, and the declined-options reasoning:
// `DESIGN_COMPARISON/06-which-colour-system.md` and `DESIGN_RULES_AUDIT.md`'s
// "Design-project comparison" section, item 7.

// ── Default Theme (Cool blue, Linear/Notion-clean) ──────────────────────────

const defaultLight: ThemePalette = {
  // 2026-07-18 "Soft daylight" palette (Visual Refresh Phase 01). Airy, pale, cool-blue
  // daylight mood — replaces the earlier "Vivid & clean" values. Every token name is
  // preserved (closed ThemePalette set); only values change. shadow stays a themed
  // translucent ink (not black) so depth shifts hue with the theme.
  // ── Surface ladder OPENED 2026-07-31 (addendum A.2) ──────────────────────────────────
  // The old ladder was flat to the point of invisibility: bg #EEF3F9 vs surface #FCFDFF was
  // 1.078:1, so a card had no edge of its own and every surface needed a border to exist at
  // all. Target: bg↔surface ≥ 1.20:1, and a legible step at each rung below it. Was:
  //   bg ↔ surface           1.212  (a card is visible without a border)
  //   surface ↔ surfaceMuted 1.282
  //   surfaceMuted ↔ inset   1.117
  //   rule ↔ surface         1.396  (see the `rule` doc comment — decorative, NOT a boundary)
  // ── Muted/inset lightened 2026-08-09 (user report: "boxes filled with grey are too dark") ──
  // surfaceMuted/surfaceInset back a `IconButton`/`Input`/chip fill in dozens of places
  // (quick-add option cells, disabled buttons, the medicine reminder panel, etc.) and read
  // heavier/greyer than intended. Both nudged toward `surface` (still ≥1.1 apart — the "visible
  // step" floor a few lines below this) rather than only softening `surfaceMuted` alone, which
  // would have flattened the surfaceMuted↔inset step instead of relieving it. `bg`/`surface`
  // themselves are untouched — this is the fill ladder only. Now:
  //   bg ↔ surface           1.212  (unchanged)
  //   surface ↔ surfaceMuted 1.179
  //   surfaceMuted ↔ inset   1.118
  //   rule ↔ surface         1.396  (unchanged)
  // Verified in lib/__tests__/colors.test.ts; those exact ratios are asserted there.
  // ── Tactile Glass, 2026-08-15: `surface` is now a COMPOSITE, and `bg` did not move ──────
  // `surface` was `#FFFFFF` — "at the ceiling on purpose". A translucent pane cannot reach
  // the ceiling, so it drops to `#F9FBFE` (`surfaceGlass` over the backdrop's darkest stop)
  // and the bg↔surface step goes 1.212 → 1.170.
  //
  // ⚠️ DO NOT "fix" that by darkening `bg`. It was measured: at `#DCE5F3` the step is back to
  // 1.212 and SIX tokens fail 4.5:1 at once (textMuted, accent, good, bad, warn, borderStrong,
  // with `border` dropping under 3:1 too). That is exactly what the 2026-07-31 note below
  // predicted — "the ladder target and the frozen tokens were mutually exclusive" — and it is
  // still true; translucency only tightened it. The relaxation is recorded as DESIGN_RULES.md
  // rule 10b, and it is a trade, not a loss: the card boundary MOVED from the fill step to the
  // edge, where `getGlassEdge()`'s shade stop is plain `border` at 3.658:1 on the pane and
  // 3.128:1 on bg. A measured 3:1 boundary is a stronger promise than a 1.21 fill step was.
  // Every text and chromatic token is untouched and still clears 4.5:1 on both rungs.
  //
  // ── Raised again, 2026-08-26 (DESIGN_COMPARISON/19 phase 1) ─────────────────────────────
  // `#F9FBFE` → `#FDFEFF`, keeping step with dark's `surface` bump — see `surfaceGlass`'s doc
  // comment above for the arithmetic (alpha 0.78 → 0.94 over the backdrop's darkest stop) and
  // for why this is the SMALLER of the two moves despite the bigger alpha jump. bg↔surface
  // goes 1.170 → 1.201:1 (still clears rule 10b's 1.15 floor, with more room than before).
  bg: '#E2EAF5',
  // = surfaceGlass composited over the backdrop's darkest stop. ⚠️ **Re-derived 2026-09-01 with
  // the alpha below (0.94 -> 0.82).** Change one, change both — `__tests__/glassMaterial.test.ts`
  // asserts the composite.
  surface: '#FAFCFE',
  surfaceMuted: '#E6EDF6',
  surfaceInset: '#D8E1EE',
  // 2026-08-20 contrast pass: #D3DBE6 → #C7D1DF, 1.346:1 → 1.488:1 on `surface`. Decorative
  // row divider ONLY — never a control boundary; the 3:1 upper bound is what stops it drifting
  // into `border`'s job. (Re-measured against the 2026-08-26 `surface` bump: 1.528:1 — still
  // inside the band.)
  rule: '#C7D1DF',
  // ⚠️ **0.94 -> 0.82 (2026-09-01), because at 0.94 the reduce-transparency switch did nothing.**
  // Maintainer: *"Glass effect enabled makes no difference, while in dark it looks good."* That
  // was arithmetic, not perception: `getGlassFill` picks between this and `surface`, and `surface`
  // IS this composited over the ground, so the two differ only by however much the ground varies
  // — 6% of a backdrop whose own range is ~19/255. Two hundred-and-fifty-fifths. At 0.82 the pane
  // transmits 18%, which is ~3x the spread and enough for `BLUR_AMBIENT` to have something to do.
  //   It also un-flattens the tier ladder, which A3's header edge needed: `surfaceRaised` over
  // `surface` was 1.002:1 and is 1.020:1 now.
  //   ⚠️ **Light will always be subtler than dark here, and that is structural, not a shortfall.**
  // `lib/__tests__/chromeRhythm.test.ts` §6 forbids any orb reaching the card band, so the ground
  // under a card is the base gradient alone and a translucent pane has little to transmit *there*.
  // The visible difference lives at the gutters and down a tall screen. Do not "fix" that by
  // lighting the middle — that is the one thing the contrast geometry cannot afford.
  surfaceGlass: 'rgba(255,255,255,0.82)',
  // ⚠️ **0.95, not 0.88, as of 2026-08-26** — a forced companion to the `surface` bump above,
  // same reasoning as dark's `surfaceGlassStrong`. At 0.88 (→ `#FCFDFF`) it was LIGHTER than
  // the old `surface` (`#F9FBFE`) but DARKER than the new one (`#FDFEFF`) — the overlay/nav
  // tier had gone from "raised" to "recessed" purely because `surface` moved past it. There is
  // very little room left before pure white (`surface` itself is already alpha 0.94), so 0.95
  // is a small nudge to `#FEFEFF`, which is enough to clear the ordering test and keeps every
  // dependent contrast well inside its floor (`text` 15.49:1, `textMuted` 6.62:1, `border`
  // 4.59:1 on it).
  surfaceGlassStrong: 'rgba(255,255,255,0.95)',
  surfaceRaised: '#FEFEFF',   // = surfaceGlassStrong composited over the backdrop's darkest stop
  // ── The pane's ramp in LIGHT (2026-09-15) ────────────────────────────────────────────────
  // The range straddles `surface` (#FAFCFE) rather than sitting above it: light's top rung is
  // already near its ceiling (see `surface`'s note — it was literally `#FFFFFF` once, and came
  // down because a pane cannot reach the ceiling and still be a pane), so the ramp buys its
  // contrast at the BOTTOM. `#F0F4FB` is the shaded stop; it is deliberately not darker,
  // because in light mode the bottom stop is where `text`'s halation headroom is spent.
  //   Light's ramp is also shallower than dark's on purpose. A white pane in a bright room has
  // very little tonal range across it — push it and the card stops reading as glass and starts
  // reading as a gradient someone applied to a card.
  glassTop: '#FEFEFF',
  // 2026-09-18, the shiny-glass pass: was `#F0F4FB`. The light pane's whole problem is that it
  // has almost no range to be lit ACROSS — `glassTop` is pinned near the ceiling (see above), so
  // every bit of tonal depth a white card can have has to be bought at the bottom. This widens
  // the ramp by ~20% in relative luminance, which is what gives the sheen and the well something
  // to read against.
  //   ⚠️ **Bounded from below by the PAGE, not by contrast, and the first draft of this pass got
  // that wrong.** It went to `#E9EFF9`, on the reasoning that every ratio improves as a light
  // surface darkens — `text` 13.5:1, `textMuted` 5.8:1, `border` 4.7:1, all fine, and every
  // guard in `lib/__tests__/colors.test.ts` stayed green. What none of them measured is the step
  // from the card's shaded CORNER to `bg` (`#E2EAF5`), which that value took to **1.049** — a
  // card bottom essentially the same tone as the page it sits on. The ladder pin measures
  // `bg`↔`surface` (1.179) and never sees the ramp's far end, which is the same green-but-stale
  // shape as measuring `glassTop` while the sheen paints past it. Both ends now have a guard.
  //   `#EDF2FA` holds that step at 1.079. That is still under rule 10b's relaxed floor and
  // deliberately so — the 2026-08-15 ruling moved a card's boundary off the fill step and onto
  // the EDGE, where `border` measures 4.83:1 against this stop and 4.48:1 against the page. The
  // fill step is a cue here, not the boundary. Don't spend what is left of it.
  glassBottom: '#EDF2FA',
  glassTopRaised: '#FFFFFF',
  glassBottomRaised: '#F7FAFE',
  // Near-white at high alpha: on a pale pane the specular line is the one place the material is
  // allowed to touch the ceiling, because it is a 1.5px line and carries no text.
  glassRim: 'rgba(255,255,255,0.95)',
  // The same blue-grey the light theme's `shadow` is mixed from, so the pane's underside and
  // its cast shadow agree about where the light is.
  //   2026-09-18: 0.12 → 0.18. This is the change that does the most for LIGHT mode, and it is
  // the opposite of the change that does the most for dark. A white pane on a pale ground
  // cannot get glassier by being lit — it is already the brightest thing on the screen — so its
  // thickness has to come from the shaded side. The inset now runs diagonally (-1.5, -1.5), so
  // this shades the RIGHT edge as well as the bottom and the card reads as a slab with a
  // measurable depth rather than a white rectangle with a line under it.
  glassWell: 'rgba(38,58,92,0.18)',
  // White on near-white does little, and that is correct rather than a mistuning: a pane in a
  // bright room has a wide, weak highlight, not a hot one. 0.45 lifts the top-left corner onto
  // `#FFFFFF` and fades out across the face, so what the sheen actually buys in light is a
  // CURVED falloff over the widened ramp above — the card stops reading as a flat plane.
  // Pushing this higher does not make light mode shinier, it makes the ramp disappear.
  //   ⚠️ **Light is the theme with HEADROOM, and that is the whole reason these two numbers are
  // an order of magnitude above dark's.** The ceiling on a white layer is whatever still lets
  // `textMuted` (`#535D6B`) clear AA, and on pure `#FFFFFF` that measures 6.68:1 — so this layer
  // may paint all the way to white and nothing breaks. Dark has five levels of room for the same
  // move (see `glassSheen` there); light has the full range. Spend it.
  glassSheen: 'rgba(255,255,255,0.45)',
  // Weaker than the sheen, and kept non-zero so the rim has a falloff under it rather than a
  // hard stop. See the token's doc for why a rim without a bloom reads as a drawn frame.
  glassBloom: 'rgba(255,255,255,0.40)',
  text: '#1B2432',
  // 2026-07-31: was #5F6A79 — re-cleared 4.5:1 against the darker bg. 2026-08-20 contrast
  // pass: #5F6978 → #535D6B, 5.36:1 → 6.44:1 on `surface` and 4.58 → 5.51 on `bg`, which was
  // the tighter of the two and sat closest to the AA floor.
  textMuted: '#535D6B',
  textInverse: '#FFFFFF',
  // 2026-07-24 contrast pass: bumped from #D3DBE6 (1.25:1 on bg, 1.37:1 on surface — invisible,
  // well under WCAG 1.4.11's 3:1 non-text minimum) to a slate-blue that clears 3:1 against both
  // bg and surface while staying in the theme's cool-blue family (contrastRatio() above verifies).
  // 2026-07-31 (A.2): nudged #7689A8 → #7284A2 to hold ≥3:1 against the darker `bg` after the
  // ladder opened (3.128:1 on bg, 3.792:1 on surface).
  // 2026-08-20 contrast pass: #7284A2 → #65768F, 3.658:1 → 4.461:1 on `surface` and
  // 3.128 → 3.814 on `bg`. `bg` was the binding side and had barely a tenth of clearance over
  // 1.4.11's 3:1; the card edge is the whole boundary in light mode under rule 10b, so that
  // margin was too thin to be the thing the layout rests on.
  // ⚠️ **#65768F -> #5A6B84 (2026-09-15) — DARKER, and that is the same change as dark's.**
  // "Brighter rim" is the ask; on a near-white card a brighter edge is a LESS visible one, so
  // light moves the other way down the scale to mean the same thing. It also repairs the
  // tightest contrast margin in the app: `border` on `bg` was 3.814 against a 3:1 floor (it had
  // already been lifted once, 2026-08-20, from 3.128 as "too thin to be the thing the layout
  // rests on"), and is 4.475 now. On `surface` 4.496 -> 5.275.
  border: '#5A6B84',
  borderStrong: '#2B5FD9',
  // accent = Save/primary action colour. Was the card-accent DS's --color-primary #2563EB;
  // darkened a hair to #235EE0 in the 2026-07-31 ladder pass — see the note below for why the
  // four chromatic tokens had to move at all.
  accent: '#235EE0',
  accentSoft: '#CFE0FB',
  accentInk: '#FFFFFF',
  // ── Semantic trio, darkened 2026-07-30 for WCAG AA (DESIGN_RULES.md rule 10) ──────────
  // All three are used as *small text*, not just as fills — `theme.good` on MedicineSurface's
  // "Taken at 08:15" and ShoppingRow's in-stock meta, `theme.bad` on error/delete labels,
  // `theme.warn` on budget-over copy. At their previous values they measured 2.69 / 3.37 /
  // 3.13 against `bg` — `good` failed even the 3:1 non-text floor, and none of the three
  // cleared the 4.5:1 body-text minimum. Darkened along their own hue until each clears 4.5:1
  // against `bg` (the harder of the two backgrounds; surface is lighter and scores ~0.45 higher).
  // Same approach as the 2026-07-24 pass that raised `border` to clear 1.4.11's 3:1.
  // Dark mode was already 7-10:1 and is untouched. Verified in lib/__tests__/colors.test.ts —
  // don't lighten these back without re-running it.
  //
  // ── Why accent/good/bad/warn moved AGAIN on 2026-07-31 (the A.2 ladder pass) ──────────
  // `surface` is now #FFFFFF — its ceiling. With the top rung pinned, the only way to reach
  // bg↔surface ≥ 1.20:1 is to DARKEN `bg`, and a darker `bg` drags every chromatic token's
  // contrast against it down. With these four frozen at their 2026-07-30 values the maximum
  // reachable bg↔surface was 1.149:1 — i.e. the ladder target and the frozen tokens were
  // mutually exclusive. So the four moved instead, by ~2.5 L\* each with hue and saturation
  // bit-identical (ΔE2000 2.2–2.8, at or below the just-noticeable difference — nobody will
  // see this). Their margins IMPROVED rather than degraded: worst-case-on-bg went 4.530 →
  // 4.626. Do not "restore" the old hexes; that re-breaks the ladder.
  good: '#167651', // 2026-07-30 #177E56 → 2026-07-31 #167651 — 4.626:1 on bg
  goodSoft: '#C4EFDD',
  // bad = Delete/destructive colour. Was the DS --status-danger #EF4444, then #CA3939.
  bad: '#BE3636', // 4.594:1 on bg
  badSoft: '#FEE2E2',
  warn: '#915D16', // was #9A6217 — 4.581:1 on bg
  warnSoft: '#FBEBD3',
  shadow: 'rgba(38,58,92,0.10)',
  overlay: 'rgba(20,28,44,0.42)',
  hintBg: '#E6EEFC',
  hintBorder: '#BAD0F6',
  hintAccent: '#3B6FE0',
  // Domain accents ordered by ROUTINE SEQUENCE (2026-07-13 redesign) — color signifies
  // "the order of things," not a random rainbow. Read in the order a user moves through a day
  // (plan → task → habit → health → meal → shop → budget → note) the hue walks a deliberate
  // arc: a smooth cool gradient across the morning "get-things-done" block (indigo → blue →
  // sky → teal), then warm midday activity (orange → green), settling to money-amber and a
  // golden-yellow note accent. Health stays OFF red (it was #DC2626 === `bad`) on a calm teal.
  // (2026-07-14 "Vivid & clean" refresh: the whole octet moved to bright, confident Tailwind-
  // 500-family hues for a higher-tier look — Shopping now reads as a fresh green (#22C55E, was
  // the muddy olive-lime #65A30D) and Notes a clean golden yellow (#EAB308, was olive-lemon
  // #C9C30D). The earlier hard rule that every domain hue must sit clear of `good`(green)/
  // `bad`(red)/`warn`(gold) was RELAXED per product direction: with the app's clear button
  // layout/section structure, a green Shopping chip near a green "done" status reads fine —
  // proximity is disambiguated by placement, not hue. Status logic is UNCHANGED: good/bad/warn
  // still drive done/overdue/soon via getStatusColor; a domain accent only shows for `default`
  // rows. See lib/domainColor.ts for the mapping.)
  // (2026-08-10 "cinematic" retune: the octet moved DOWN a step, from Tailwind-500-family to
  // 600/700-family — richer and less pastel. The 500 set was tuned when these were fills; since
  // the 2026-08-05 reset they are EDGES on a white card, and a pale edge on white is barely an
  // edge: featNote #E6BC1C measured 1.81:1 against `surface`, effectively invisible. Worst case
  // is now 2.94:1 and best 6.29:1. Each screen keeps its hue FAMILY so nothing has to be
  // relearned — only the depth changed.
  //
  // ⚠️ The L* spread below is DELIBERATE and is not a tidiness bug. The proposal this came from
  // argued for "identical saturation and brightness curves"; that is the one thing the identity
  // block above forbids, for the reason stated there — equal lightness destroys the only channel
  // that survives colour blindness and greyscale. Minimum |ΔL*| between any two of the eight is
  // 10.7 here (light). Do NOT flatten these to a common lightness.
  //
  // Two picks are load-bearing and were NOT the obvious choice:
  //   · featShop is a TRUE green (#15803D), not an emerald (#059669). Emerald landed 0.2 L* from
  //     featHealth's teal — identical in greyscale, which breaks rule 11. A true green separates
  //     from teal by hue, not just lightness (ΔE 33.5 light / 21.3 dark).
  //   · featScan is #A855F7, not #8B5CF6. Against featPlan's indigo, #8B5CF6 gave ΔE 14.0;
  //     #A855F7 gives 20.8.
  // Re-measure with CIE Lab before changing any value here; every one clears contrastOn() ≥3:1.)
  featPlan: '#4F46E5',   // 1 · indigo   — plan the day
  featTask: '#2563EB',   // 2 · blue     — do tasks
  featHabit: '#0284C7',  // 3 · sky      — keep habits
  featHealth: '#0D9488', // 4 · teal     — track health (off red/`bad`)
  featMeal: '#EA580C',   // 5 · orange   — eat (2026-07-18: muted off neon #F5843A, less candy)
  featShop: '#15803D',   // 6 · green    — shop (2026-07-18: muted off neon #34C06A, less candy;
  // 2026-08-10: emerald → true green, see the greyscale note above)
  featBudget: '#D97706', // 7 · amber    — money (2026-07-20: deepened/desaturated off the
  // brighter #F0A81E — that shade read as too loud/candy next to the tab bar's new neutral
  // blue selection accent; same hue family, calmer). Unwired — no screen maps to it.
  featNote: '#CA8A04',   // 8 · yellow   — reflect / note
  // Scan screen hue — violet, distinct from featPlan indigo. Per-screen color only
  // (Scan has no domain bubble); read via lib/screenColor.ts (2026-07-18).
  featScan: '#A855F7',
  // The app's own blue — identical to light `accent`. See the type's note.
  featHome: '#235EE0',

  // ── Card identity: NINE NAMES, FOUR VALUES (2026-07-31, addendum A.3) ────────────────
  // Superseded the 2026-07-28 nine-hue "widened ramp". That pass fixed the wrong problem: the
  // ramp was widened so nine badges could be told apart, when the real issue was that nine
  // identities is more than anyone learns. The values now come from IDENTITY_HUES above —
  // read the ⚠️ L\* constraint there before changing any of them.
  //
  // The mapping, stated once (this is what a consumer-migration should follow):
  //   cardPlan   → todo     (plans)
  //   cardTask   → todo     (tasks; goals ride the same hue, they have no card* token)
  //   cardHabit  → habits
  //   cardHealth → health   (health entries, medicines, episodes)
  //   cardShop   → shopping
  //   cardMeal   → shopping (food/recipes are part of the shopping world)
  //   cardBudget → shopping (already dead per the audit — nothing reads it)
  //   cardScan   → shopping (already dead per the audit — nothing reads it)
  //   cardNote   → notes    (amethyst — was NEUTRAL until the 2026-08-16 categorical brief;
  //                          Home still has no identity hue, and no token either)
  //
  // The four retired names are kept as ALIASES rather than deleted, deliberately: consumers
  // (lib/domainColor.ts's DOMAIN_TOKEN, and every screen behind it) keep compiling untouched,
  // a later consumer-migration pass can retire them one at a time, and backing the whole
  // collapse out is a one-commit revert of this block. Do not delete a name here before its
  // consumers are gone.
  //
  // Identity hues are MODE-INVARIANT now — the dark palette repeats these same four values
  // instead of lightening each one ~0.20 the way the old ramp did. Lightening per mode would
  // change the L\* gaps per mode, and the L\* spread is precisely the thing that has to hold.
  cardPlan: IDENTITY_HUES.todo.hue,
  cardTask: IDENTITY_HUES.todo.hue,
  cardHabit: IDENTITY_HUES.habits.hue,
  cardHealth: IDENTITY_HUES.health.hue,
  cardMeal: IDENTITY_HUES.shopping.hue,
  cardShop: IDENTITY_HUES.shopping.hue,
  cardBudget: IDENTITY_HUES.shopping.hue,
  cardNote: IDENTITY_HUES.notes.hue,
  cardScan: IDENTITY_HUES.shopping.hue,

  // Reserved priority/category ramps from the 2026-07-14 Claude Design brief — no live
  // feature reads these yet (dormant `priority` SQLite column, unwired category concept).
  priorityHigh: '#C4341F',
  priorityHighSoft: '#FBEAE8',
  priorityMedium: '#B7691A',
  priorityMediumSoft: '#FDF1E1',
  priorityLow: '#5B6472',
  priorityLowSoft: '#EEF1F4',

  categoryWork: '#2854C9',
  categoryWorkSoft: '#EFF3FF',
  categoryHealth: '#0F8B63',
  categoryHealthSoft: '#ECF9F5',
  categoryHome: '#A9631E',
  categoryHomeSoft: '#FBF1E8',
  categoryPersonal: '#7A4FC9',
  categoryPersonalSoft: '#F3EEFC',
  categoryShared: '#B23E82',
  categorySharedSoft: '#FBEAF3',
};

const defaultDark: ThemePalette = {
  // ── "True black" palette, 2026-08-10 ────────────────────────────────────────────────────
  // Replaces the 2026-07-18 "Midnight glass" deep-navy set, on the maintainer's instruction
  // after an outside design review: pure black leverages OLED hardware (an unlit pixel draws
  // no power and gives infinite local contrast), and the neutral greys that go with it drop
  // the navy cast the whole dark mode used to carry. Every token NAME is preserved; only
  // values change, and only in this block — the light palette is untouched, deliberately.
  //
  // The review supplied three surface values (background #000000, card #121212, elevated
  // #1E1E1E) for a ladder that has four rungs here. They map as below, with only the deepest
  // well invented. `surface` takes the ELEVATED value rather than the card one because it is
  // the only assignment where a card still reads as raised off a pure-black page
  // (bg↔surface 1.260 vs 1.121 — the ≥1.20 floor in colors.test.ts) and it spends both
  // supplied hexes instead of discarding one.
  //
  // ── Surface ladder, and where it had to give ────────────────────────────────────────────
  //   bg ↔ surface           1.260   (floor ≥1.20 — holds; see the 2026-08-26 update below)
  //   surface ↔ surfaceMuted 1.124   (floor ≥1.10 — holds; see the 2026-08-26 update below)
  //   surfaceMuted ↔ inset   1.057   (floor RELAXED to ≥1.05 — see below)
  //   rule ↔ surface         1.119   (band RELAXED to ≥1.10 — see below)
  // ⚠️ The bottom of the ladder is arithmetic, not taste. A pure-black `bg` leaves ~0.006 of
  // relative luminance for two rungs beneath `surface`; there is no pair of hexes that keeps
  // a 1.10 step at both. If you want the 1.10 floor back, `bg` has to leave black — that is
  // the trade, and it is the one thing this palette exists to avoid.
  //
  // ── `surface` raised, 2026-08-26 (DESIGN_COMPARISON/19 phase 1, "the card surface,
  // the change that fixes 'clouded'") ─────────────────────────────────────────────────────
  // `#1E1E1E` → `#2C2C2C` was the FIRST attempt. `bg`↔`surface` was still only 1.260:1 against
  // a pure-black page — enough to clear the 1.20 floor, not enough for a card to read as
  // having an edge of its own without one drawn on it — and `#2C2C2C` fixed that
  // (bg↔surface 1.504:1). But nobody had checked the move against anything but bg↔surface,
  // rule↔surface and white text↔surface, and it broke four already-shipped WCAG floors
  // measured against `surface`: `accent` (4.00:1), `bad` (4.01:1), `IDENTITY_HUES.notes`
  // (3.93:1) and the `dinner` meal hue (3.83:1) — all under 4.5.
  //
  // **`#242424` is the corrected value, same day, same phase.** Less lift than `#2C2C2C`, but
  // enough for a real boundary and small enough that every chromatic floor re-clears once the
  // four broken hues are lifted a little too (see `accent`/`bad` below, `IDENTITY_HUES.shopping`/
  // `.notes` above, and `dinner`/`snack` in components/FoodTab.tsx — shopping and snack are not
  // themselves broken but had to move to keep their ladders' `>=7 L*` step to their now-lifted
  // neighbour; see lib/__tests__/colors.test.ts's `CHROMATIC_FLOOR` comment for the derivation).
  //   bg ↔ surface           1.353   (up from 1.260, not as far as `#2C2C2C`'s 1.504)
  //   surface ↔ surfaceMuted 1.207   (up from 1.124 — `surfaceMuted`/`surfaceInset` untouched)
  //   surfaceMuted ↔ inset   1.057   (unchanged — neither token moved)
  //   rule ↔ surface         1.378   (up from 1.119 — `rule` unchanged, `surface` moved past it)
  // White `text` on `surface` goes 16.67:1 → 15.52:1 — inside rule 10a's 7–17 halation band
  // with real room either side, lighter than `#2C2C2C`'s 13.97:1 would have been.
  bg: '#000000',
  surface: '#242424',
  surfaceMuted: '#121212',
  surfaceInset: '#0A0A0A',
  // ── Tactile Glass, 2026-08-15; re-derived 2026-08-26 for the `#242424` correction ─────────
  // `rgba(255,255,255,0.1412)` over a `#000000` ground composites to EXACTLY `#242424` — the
  // ground is pure black, so the composite is just `alpha × 255`: 36/255 = 0.1412. (Was
  // `0.1725` → `#2C2C2C` for a few hours during the same phase, and `0.118` → `#1E1E1E` before
  // that.) The ground really is pure black: ScreenBackground's DARK.base is three `#000000`
  // stops with both radial glows at opacity 0, and its branch art is edge-anchored with the
  // centre box (where cards live) kept clear by design.
  //
  // ⚠️ The brief's "5% to 10%" ceiling is stale — the alpha is set by the HALATION CEILING,
  // not by taste: at 7% the pane would be `#121212` and `text` measures 17.0:1 on it, past the
  // 16:1 bound rule 10a defends. 14.12% is what `#242424` actually needs; it is not a free
  // choice.
  // ⚠️ **TINTED AT 0.55, NOT NEUTRAL GREY AT 0.75 (2026-09-25) — and this is the FIFTH round of
  // "still not looking like frosted or shiny glass", so read the measurement before touching it.**
  //
  // CLAUDE.md's A3 rule says two failures on one line means the diagnosis is wrong, not the
  // implementation. There had been four: #717's ramp and #732's sheen/bloom/rim both painted the
  // CARD; #733 lit the field, then made the pane transmit. So this round measured the shipped
  // render instead of tuning it a fifth time, and every glass cue turned out to be present in the
  // code and BELOW THE THRESHOLD OF NOTICING in the pixels:
  //
  //   | cue | designed | what reached the screen |
  //   |---|---|---|
  //   | transmission | 25% | **3–8 levels** on the card face — invisible |
  //   | the lit ramp | 23 levels, `glassTop`→`glassBottom` | spread over a **470px** card = 0.05 levels/px |
  //   | `glassSheen` | white | **2.8%** alpha = 7 levels |
  //   | `glassBloom` | white | **1.5%** alpha = 4 levels |
  //
  // Sampled off `visual-baselines/dark/home-populated.png`: the card face was `rgb(52,53,66)` at
  // **21% saturation**, on a field of `rgb(12,14,34)` at **65%**. Across the full width of a card
  // the face varied by five levels. That is a flat grey slab, and no ramp, sheen or rim painted
  // on a flat grey slab reads as glass — which is exactly why four rounds of painting it did not.
  //
  // **The cause is this token, and it is the ALPHA and the HUE together.** A 75%-opaque NEUTRAL
  // veil desaturates whatever is behind it by roughly five times: three quarters of the card was
  // flat grey that had nothing to do with the scene. Glass reads as glass by being made of the
  // same light as its surroundings, and `48,48,48` is made of no light at all.
  //
  // **What changed, and what provably did not.** Over the unlit reference this composites to
  // `rgb(32,35,52)` where `surface` is `rgb(36,36,36)` — a luminance difference of **0.4%**, with
  // `text` 15.54:1 vs 15.52:1, `textMuted` 7.23:1 vs 7.22:1 and `border` 5.58:1 vs 5.58:1. Every
  // contrast claim made about `surface` is therefore true of the glass card too; only the HUE
  // moves. Measured on the real render the card face goes `rgb(52,53,66)` → `rgb(50,55,86)` and
  // **saturation 21% → 42%**, at a `textMuted` of 3.45:1 against the shipped 3.63:1 — i.e. the
  // material is transformed and the contrast is where it already was.
  //
  // ⚠️ **The byte-equality invariant is GONE ON PURPOSE, not overlooked.** `48 × 0.75 = 36`
  // made this token equal `#242424` by construction, and that construction WAS the defect — a
  // veil that composites to a neutral grey is a neutral grey. `__tests__/glassMaterial.test.ts`'s
  // guard is rewritten in place to assert what byte equality was only ever a proxy for: that the
  // glass card and the opaque fallback are interchangeable for every contrast ratio. It also now
  // pins the tint itself, so nothing can quietly return this to neutral.
  //
  // ⚠️ **A brighter or more transmissive veil was measured and NOT taken.** Raising the specular
  // with it (`glassSheen` 0.028 → 0.09, `glassBloom` 0.015 → 0.05) renders as visibly glossier and
  // costs real legibility: `textMuted` falls to **2.91:1**, against 3.45:1 here and 3.63:1 as
  // shipped. Gloss is available and it is not free; it is a maintainer call, not a tuning nudge.
  //
  // **0.55 → 0.65 (2026-10-07, maintainer report).** With the painted tree now drawn at full
  // strength on every screen, muted labels over the trunk ("brukt", "igjen", "Ingenting i dag")
  // were hard to read, and the ask was *"øk opasiteten … litt"*. The RGB was raised in step
  // (58,64,94 → 49,54,80) so the veil over black still composites to ≈`rgb(32,35,52)` — every
  // contrast figure above holds unchanged; only how much of a LIT field reaches the face drops,
  // 45% → 35%. `__tests__/glassMaterial.test.ts` caps the alpha at 0.65.
  surfaceGlass: 'rgba(49,54,80,0.65)',
  // ⚠️ **0.1882, re-derived 2026-08-26 alongside the `#242424` correction.** `surfaceRaised`
  // (the overlay/nav tier — a sheet, modal, or floating header/bar) has to stay LIGHTER than
  // plain `surface`, or "raised" reads backwards; `__tests__/glassMaterial.test.ts` asserts
  // that ordering directly. 0.1882 composites to `#303030` (raw 48), clear of `surface`
  // (raw 36) by the same margin (12) the `#1E1E1E`/`#292929` pair had, and every dependent
  // contrast (`text` 13.20:1, `textMuted` 6.14:1, `border` 3.87:1 on it) still clears its
  // floor with room, including the halation ceiling (`text` stays well under 16:1 on this
  // rung).
  surfaceGlassStrong: 'rgba(255,255,255,0.1882)',   // -> #303030, the overlay/nav tier
  surfaceRaised: '#303030',   // that composite, painted flat — what a sheet/modal actually uses
  // ── The pane's ramp in DARK (2026-09-15) ─────────────────────────────────────────────────
  // `surface` is `#242424` (raw 36) and the ramp straddles it: `#3B3B45` (raw ~59 mean) at the
  // lit corner down to `#232328` (raw ~36) at the shaded one, so the pane AVERAGES a shade
  // above where it used to sit flat and reads as a slab catching light rather than as a filled
  // rectangle. The values are picked against two hard bounds, both measured rather than chosen:
  //   · **`glassBottom` is bounded from BELOW by halation, not by taste.** `text` is pure
  //     `#FFFFFF` here, and DESIGN_RULES rule 10a caps it at 17:1. `#232328` puts it at
  //     ~15.6:1 — inside the band with a little room. `#1E1E22`, which looks better, measures
  //     ~16.6:1 and spends all of it; don't take the bottom stop down without re-measuring.
  //   · **`glassTop` is bounded from ABOVE — and as of 2026-09-18 it is `textMuted` that binds,
  //     not `border`.** This used to read "bounded from ABOVE by `border`", which was true while
  //     the ramp was the only thing the pane painted. The sheen and the bloom now stack white
  //     over the lit corner, so "the LIGHTEST thing the pane paints" is a COMPOSITE rather than
  //     a token, and re-measuring against that composite is what found the tighter of the two
  //     bounds: at `#43434B` `border` still holds 3.52:1 with room to spare, while `textMuted`
  //     (`#B0B0BA`) is down to 4.56:1 and about to fail AA on the cards it is printed on.
  //     **So the pane's ceiling in dark is ~`#43434B`, it is five levels above `glassTop`, and
  //     the sheen's alpha is what spends them** — see `glassSheen` below. Raise `glassTop` and
  //     the sheen has to come down by the same amount; they share one budget.
  // Both stops carry a hint of blue (`45`/`28` in the blue channel against `3B`/`23`) because a
  // neutral grey ramp on a true-black page reads as dust rather than as glass — the same reason
  // `rule` is `#3A3A42` and not `#3A3A3A`.
  glassTop: '#3B3B45',
  glassBottom: '#232328',
  // One rung lighter at both ends, the same relationship `surfaceRaised` (#303030) already has
  // to `surface` (#242424) — a sheet, modal, floating header or nav bar floats ABOVE the cards,
  // so it cannot be painted darker than they are.
  //   ⚠️ **`#42424A` is a CEILING found by measurement, not a taste pick, and `textMuted` is
  // what sets it — not `border`, which is the bound on the ambient rung.** This started at
  // `#47474F` and `lib/__tests__/colors.test.ts` rejected it: `#B0B0BA` on `#47474F` is
  // **4.28:1**, under WCAG AA, and a sheet is mostly secondary text. `#42424A` is the first
  // value up from there that clears (4.63:1), with `border` at 3.58:1 and `text` at 9.95:1,
  // comfortably inside rule 10a's band. This is the app's LIGHTEST painted surface, so it is
  // the stop every "does the ink still work" question is worst-case against — don't lift it
  // without re-running that block.
  glassTopRaised: '#42424A',
  glassBottomRaised: '#2C2C32',
  // ⚠️ **0.38 → 0.72 on 2026-09-18, and the old value was not a mistuning — it was INVISIBLE by
  // construction.** The rim is drawn just INSIDE the card's border, and that border is
  // `theme.border` = `#9A9AA6` on all four sides (it has to be: WCAG 1.4.11's 3:1 boundary, and
  // Android will only antialias a rounded corner when all four border colours are EQUAL). At 38%
  // white over `#3B3B45` the rim composited to `#85858C`, luminance 0.237 — **darker than the
  // `#9A9AA6` frame sitting immediately outside it**, luminance 0.327. So the app drew a bright
  // line with a dimmer line inside it, which the eye reads as a double frame and never as a lit
  // edge. That is the measured reason the 2026-09-15 ramp landed and the cards still did not
  // look like glass: the one element that was supposed to say "light source" was being outshone
  // by the element that says "boundary".
  //   At 0.72 it composites to `#C8C8CB`, luminance 0.579 — comfortably past the border — so the
  // sequence from outside in is finally shadow → frame → LIGHT → pane. It carries no text, so
  // unlike every other white layer on this pane it has no AA ceiling over it; what bounds it is
  // taste. Past ~0.85 the rim stops reading as an edge catching light and starts reading as a
  // white outline drawn around the card.
  glassRim: 'rgba(255,255,255,0.72)',
  // ⚠️ **These two are SMALL, and the smallness is arithmetic rather than timidity — read this
  // before "fixing" them upward.** Dark mode has almost no brightness headroom left. The pane
  // may not paint brighter than about `#43434B` or `textMuted` (`#B0B0BA`) drops under AA on the
  // very cards it is printed on, and `glassTop` is already `#3B3B45`. That is **five levels of
  // room**, total, for every white layer stacked on the lit corner.
  //   0.028 and 0.015 stack to alpha 0.0426 over `glassTop` — `#43434D`, where `textMuted`
  // measures 4.545:1 and `border` 3.512:1. Both floors hold with the margin of a rounding error,
  // which is the honest description of this ceiling.
  //   ⚠️ **That 0.0426 is the alpha with NO radial falloff applied, and it is deliberately the
  // number the guard checks.** The sheen's actual in-card peak is lower (its centre sits outside
  // the card, so the brightest pixel a card shows is already ~20% down the falloff), and an
  // earlier draft of this pass spent that difference — 0.035 rather than 0.028 — on a slightly
  // hotter highlight. It was taken back out on purpose: a bound that survives only because of
  // the gradient's geometry silently becomes false the moment someone retunes the ellipse, and
  // `lib/__tests__/colors.test.ts` would have gone on passing. Two levels of highlight is not
  // worth a guard that can drift. Full alpha is what the palette is bounded on.
  //   So in DARK the sheen is what gives the face curvature, and it is the rim above and the
  // well below that do the visible work. In LIGHT it is the other way round. Neither theme gets
  // the same effect by the same means, and a pass that retunes one should not assume the other.
  glassSheen: 'rgba(255,255,255,0.028)',
  glassBloom: 'rgba(255,255,255,0.015)',
  // Deeper than the rim is bright, because on a black ground the underside of a pane is the
  // edge that disappears — the shade is what keeps the bottom of a card from bleeding into the
  // gutter beneath it.
  glassWell: 'rgba(0,0,0,0.55)',
  // Supplied as "border.subtle". It is a DIVIDER weight, not a control boundary — 1.119:1 on
  // `surface`, nowhere near WCAG 1.4.11's 3:1 — so it lands on `rule`, which is exactly the
  // token this codebase split out for decorative hairlines, and NOT on `border`. Using it as
  // a card/input/chip edge would erase the border-as-grouping-signal system the 2026-08-05
  // card reset is built on. See `border` below for the value that does that job.
  // 2026-08-20 contrast pass, on the maintainer's *"a bit more contrast so it's easier to
  // visually navigate between things"*: #27272A → #3A3A42, taking the divider from 1.119:1 on
  // `surface` to 1.480:1 (re-measured at 1.378:1 after the 2026-08-26 `surface` correction to
  // `#242424` — still a HAIRLINE and still nowhere near a control boundary; briefly 1.239:1
  // during the same phase's `#2C2C2C` attempt). The upper bound that keeps it from quietly
  // becoming a second `border` is asserted at 3:1 and is what a further lift would run into —
  // and it is the practical CEILING on how much higher `surface` can go: push `surface` up to
  // meet `rule` and the divider vanishes against the card it sits on, which is exactly what
  // made `#2C2C2C` the wrong amount of lift. The value stops being the design review's
  // supplied "border.subtle" verbatim; that was never the point of it, the WEIGHT was.
  rule: '#3A3A42',
  // ⚠️ PURE WHITE, 15.52:1 on `surface` as of the 2026-08-26 `surface` correction to `#242424`
  // (was 16.67:1 at `#1E1E1E`, briefly 13.97:1 during the same phase's `#2C2C2C` attempt) —
  // comfortably inside the 7–17 halation band DESIGN_RULES.md rule 10a defends, where it used
  // to sit right at the edge of it. Both moves that pushed the ceiling out to admit the old
  // 16.67 were by instruction: 2026-08-10 raised the ceiling 12 → 16 for the true-black
  // palette's `#F3F4F6`, and 2026-08-16's brief §5 requires "Primary text (Headers, main
  // tasks) must be pure white (#FFFFFF)", which needed 17. The original reasoning has still
  // never been shown to be wrong — near-white text on a dark surface blooms for astigmatic
  // readers, and it is the most common dark-mode legibility complaint there is. Raising
  // `surface` is what actually bought this number room again; if a complaint ever comes back
  // from a real device even at 15.52:1, THIS is still the token to pull back first (toward
  // ~#D8DADF).
  text: '#FFFFFF',
  // Brief §5: "Secondary text (dates, placeholders) must be a highly legible silver/grey
  // (rgba(255,255,255,0.6))". A literal 60% white over `surface` composites to `#8E8E8E`, which
  // lands at 4.99:1 — legible, but the brief's own word is "highly", and a flat neutral next to
  // a pure-white primary reads as dirty rather than as silver. `#A1A1AA` is that value opened up
  // to 6.50:1 on `surface` / 8.19:1 on `bg`, with a faint cool cast so it belongs to the same
  // family as the white above it. Do not take it below ~#8E8E8E; that is the AA cliff.
  // 2026-08-20 contrast pass: #A1A1AA → #B0B0BA, 6.50:1 → 7.75:1 on `surface`. Still visibly
  // secondary against a 16.67:1 pure-white primary, which is the only thing this token has to
  // stay under. The AA cliff named above (~#8E8E8E) is in the other direction and untouched.
  textMuted: '#B0B0BA',
  textInverse: '#0A0A0A',
  // NOT the supplied #27272A (1.41:1 on bg, 1.26:1 on surface — an invisible control edge).
  // Derived instead to clear WCAG 1.4.11's 3:1 on every rung it is ever drawn against:
  // 4.808:1 on bg, 3.817:1 on surface, 4.289:1 on surfaceMuted. Neutral rather than the old
  // slate-blue #5F7090, to match the greyed-out surfaces above.
  // 2026-08-20 contrast pass: #787882 → #8A8A95, 3.817:1 → 4.882:1 on `surface` (6.150:1 on
  // bg, 5.486:1 on surfaceMuted). This is the token `getGlassEdge`'s shade stop draws, so it is
  // what actually says where a card ends now that the fill step is soft — see rule 10b.
  // Re-measured after the 2026-08-26 `surface` correction to `#242424`: 4.546:1 on `surface`
  // (was 4.090:1 during the same phase's `#2C2C2C` attempt; bg/surfaceMuted ratios unchanged,
  // since neither token moved) — still comfortably clear of the 3:1 floor.
  // ⚠️ **#8A8A95 -> #9A9AA6 (2026-09-15), the glass pass.** The rim is the whole of a card's
  // boundary since #706 made it one uniform colour on four sides, so making a card read as a
  // pane of glass is mostly making its edge read. This SPENDS nothing: on `surface` it goes
  // 4.546 -> 5.579 and on `bg` 6.150 -> 7.547, so WCAG 1.4.11's 3:1 floor gains margin rather
  // than losing it, and it moves further from `rule` (1.378), whose own pin is an upper bound.
  border: '#9A9AA6',
  borderStrong: '#A8A8B4',
  // ── Vibrant pass, 2026-08-16 (brief §4: "highly saturated, vibrant jewel tones") ──────────
  // Dark mode only — light keeps its own accessible values, which are constrained by a pale
  // background these hues cannot survive.
  //
  // ⚠️ `accent` is ELECTRIC BLUE and deliberately not cyan, even though the brief lists "Neon
  // Cyan" first. Cyan is spoken for: brief §7 assigns `#05D9E8` to Habits as a CATEGORY colour,
  // and an accent that matches one category's identity makes every primary button on every
  // other screen look like it belongs to Habits. Blue is the one vivid slot the five
  // categoricals leave open (nearest is Habits' cyan, now ΔE2000 33.1 — see the 2026-08-26
  // retune below).
  // 4.78:1 on `surface` (was 4.53) as of 2026-08-16, so that pass also retired the 4.4 floor's
  // last excuse — see `bad` below. contrastOn() still picks the dark ink, so nothing on an
  // accent fill flipped.
  //
  // ── Retuned 2026-08-26 (DESIGN_COMPARISON/19 phase 1's `surface` correction) ─────────────
  // `#1E88FF` → `#298AFF`. Raising dark `surface` to `#242424` (see that token's own comment)
  // dropped `accent` from 4.78:1 to 4.45:1 — under AA — because a chromatic token's contrast
  // is measured against `surface`, and a lighter `surface` narrows every gap to a fixed hue.
  // Lifted along the same hue (electric blue, not desaturated) to L\* 57.9, clearing 4.5 with
  // a small margin: 4.564:1 on `surface`, 6.174:1 on `bg`. `accentInk` (`#0A0A0A`) still clears
  // 3:1 on the new fill (5.82:1) with room; nothing on an accent fill changed which ink it uses.
  accent: '#298AFF',
  accentSoft: '#12233D',
  accentInk: '#0A0A0A',
  // Bright emerald, per the brief's named example. 9.30:1 on `surface` as of the 2026-08-26
  // `surface` correction (was 9.98:1 at `#1E1E1E`) — untouched, still well clear of AA.
  good: '#00E58A',
  goodSoft: '#0B2A20',
  // ⚠️ Retuned off `#EF4444`, and that FIXES a documented shortfall rather than creating one:
  // #EF4444 measured 4.430:1 on `surface` — 0.07 under AA — and was kept on instruction in the
  // 2026-08-10 pass, which is the sole reason `CHROMATIC_FLOOR.dark` in colors.test.ts was
  // relaxed to 4.4. `#FF3B5C` (2026-08-16) was 4.79:1, so that floor went back to 4.5 in the
  // same change.
  //
  // ── Retuned again 2026-08-26, same cause as `accent` above ────────────────────────────────
  // `#FF3B5C` → `#FF415E`. The `surface` correction to `#242424` dropped this to 4.46:1 —
  // under AA again. Lifted along the same hue to L\* 57.9: 4.561:1 on `surface`, 6.170:1 on
  // `bg`. `CHROMATIC_FLOOR.dark` stays 4.5 — this fix keeps the floor rather than reopening it.
  bad: '#FF415E',
  badSoft: '#2E1215',
  warn: '#FFB300',
  warnSoft: '#2D2109',
  // Neutral now, not navy-tinted — a blue-black shadow over a true-black page reads as a
  // colour cast on the one surface that is supposed to have none.
  shadow: 'rgba(0,0,0,0.72)',
  overlay: 'rgba(0,0,0,0.68)',
  hintBg: '#101826',
  hintBorder: '#22304A',
  hintAccent: '#6EA8FF',
  // Dark mirrors the light "Vivid & clean" arc (2026-07-14): same hue families, brighter
  // tints for the dark surface. Order plan → task → habit → health → meal → shop → budget →
  // note; health = teal (off red/`bad`). See the light block above for the full rationale
  // (bright Tailwind-family hues, collision-avoidance relaxed) and lib/domainColor.ts.
  // (2026-08-10: dark mirrors of the light "cinematic" retune above — each is its light value
  // lifted toward white by a per-hue amount, NOT a uniform lift. A uniform lift compressed the
  // set into L* 60–72 and put featShop 8.5 ΔE from featHealth; the per-hue lifts hold the spread
  // at L* 55.5–73.1 with the closest pair at ΔE 17.0, matching what the old set managed (17.5).
  // Every value clears 3:1 against `surface` — worst is featPlan at 4.18:1 — and note
  // computeBorderRamp lightens these AGAIN at render in dark mode, so they are the floor, not
  // the drawn colour.)
  // ── ALIGNED TO THE FIVE CATEGORICALS, 2026-08-16 (brief §7) ─────────────────────────────
  // The dark octet no longer mirrors light's routine-sequence arc. It can't: `feat*` is what
  // `lib/screenColor.ts` resolves for a screen's hue (its 5% pane wash until 2026-08-20), and
  // `card*` is what the badge
  // on that same pane draws — so a teal Health wash under a neon-rose Health badge is one
  // screen wearing two identities. The brief's "distinct visual identity for each section"
  // means those two agree, so the five named categoricals are repeated here verbatim.
  //
  // ⚠️ **LIGHT MODE IS DELIBERATELY NOT TOUCHED.** Its octet is the 2026-08-10 "cinematic"
  // set, tuned for legibility against a pale card; these neons measure 1.1–1.5:1 there. Light
  // is the accessibility path now (see the dark-default note in store/useSettingsStore.ts),
  // and making it worse to make it consistent is the wrong trade. The consequence — light mode
  // has a teal Health wash under a rose Health badge — is known and accepted.
  //
  // ⚠️ The six categorical entries below are `IDENTITY_HUES` VERBATIM and must stay that way —
  // they moved with the 2026-08-17 lightness-ladder recalibration (and `featShop`/`featNote`
  // moved again on 2026-08-26 with the shopping/notes retune — see IDENTITY_HUES' own addendum)
  // and would silently un-align the wash from its badge if left behind. Copied rather than
  // referenced only because this block is a literal palette; `lib/__tests__/colors.test.ts`
  // asserts they agree.
  //
  // Three of the nine are NOT one of the five named categories and are picked to stay clear of
  // all of them rather than to mean anything new. **They are deliberately NOT on the ladder**,
  // and the reason is that they cannot be seen beside it: `feat*` is a per-SCREEN wash, one
  // screen at a time, and the only surface that shows several at once is Home — whose preview
  // cards are To-do, Habits, Shopping and Notes, i.e. four of the five. Food, Scan and Budget
  // have no Home card, so `featMeal` sharing Shopping's rung (L\* 66.0 vs 64.7) costs nothing
  // that is ever on screen together. Don't "finish the ladder" by putting them on it — that
  // would spend rungs the five categories need.
  featPlan: '#FFD700',   // goals — rides To-do's gold (this token has no live consumer; see
  // lib/screenColor.ts's SCREEN_TOKEN note on `goals`)
  featTask: '#FFD700',   // the to-do list — gold (ladder rung 1)
  featHabit: '#05D9E8',  // habits — electric cyan (rung 2)
  featHealth: '#FF8CB2', // health — rose (rung 3)
  featMeal: '#FF7A1A',   // food & meals — neon orange. Part of the shopping world, but its own
  // screen, so it can't just take Shopping's green; orange is the nearest free slot.
  featShop: '#24B451',   // shopping — emerald (rung 4; was #0DB34A until the 2026-08-26 retune)
  featBudget: '#FFB300', // money — unwired, no screen maps to it
  featNote: '#B660FF',   // notes — violet (rung 5; was #B45CFF until the 2026-08-26 retune)
  featScan: '#7C5CFF',   // scan & receipts — electric indigo. It was violet, which Notes owns;
  // moved along the hue wheel rather than being left to collide with it. It still sits closest
  // to Notes of anything here (ΔE2000 9.92 against the retuned `#B660FF`, was 9.4 against the
  // pre-2026-08-26 value) and is left alone on purpose: rotating it further toward blue just
  // trades that for a collision with `accent` (`#298AFF` as of the same retune, ΔE 19.64
  // today), and Scan is a pushed sub-screen that shares no view with either.
  // The app's own blue — identical to dark `accent`. See the type's note.
  featHome: '#298AFF',

  // Card identity (dark) — IDENTICAL to light as of 2026-07-31 (addendum A.3). The old ramp
  // lightened every stop ~0.20 for the dark surface; the five collapsed hues do NOT, because
  // their separation is carried by the L\* gaps (see IDENTITY_HUES) and lightening per mode
  // would give dark mode a different set of gaps than light — which is exactly what the
  // 2026-08-17 recalibration re-established, so this constraint is live again rather than
  // vestigial. Same nine-name → four-value
  // aliasing as the light block; the mapping table lives there, stated once.
  cardPlan: IDENTITY_HUES.todo.hue,
  cardTask: IDENTITY_HUES.todo.hue,
  cardHabit: IDENTITY_HUES.habits.hue,
  cardHealth: IDENTITY_HUES.health.hue,
  cardMeal: IDENTITY_HUES.shopping.hue,
  cardShop: IDENTITY_HUES.shopping.hue,
  cardBudget: IDENTITY_HUES.shopping.hue,
  cardNote: IDENTITY_HUES.notes.hue,
  cardScan: IDENTITY_HUES.shopping.hue,

  // Reserved priority/category ramps — dark values from the 2026-07-14 Claude Design brief.
  priorityHigh: '#F0685A',
  priorityHighSoft: '#2A0F0D',
  priorityMedium: '#E0A030',
  priorityMediumSoft: '#2A2010',
  priorityLow: '#8A93A0',
  priorityLowSoft: '#171C24',

  categoryWork: '#6E9CF5',
  categoryWorkSoft: '#101B33',
  categoryHealth: '#34C99A',
  categoryHealthSoft: '#0B241C',
  categoryHome: '#E0A050',
  categoryHomeSoft: '#2A2013',
  categoryPersonal: '#B197F0',
  categoryPersonalSoft: '#201A33',
  categoryShared: '#E870B0',
  categorySharedSoft: '#2E1522',
};

// ── Theme registry ───────────────────────────────────────────────────────────

export const THEMES: Record<ThemeName, ThemeVariant> = {
  default: { light: defaultLight, dark: defaultDark },
};

/**
 * Resolve a theme palette for the given theme name and mode.
 * Returns the light palette for the theme, or dark if isDark is true.
 */
export function getThemePalette(themeName: ThemeName, isDark: boolean): ThemePalette {
  const variant = THEMES[themeName];
  if (!variant) {
    return THEMES.default[isDark ? 'dark' : 'light'];
  }
  return isDark ? variant.dark : variant.light;
}
