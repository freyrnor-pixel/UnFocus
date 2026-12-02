/**
 * AddRow.tsx — ONE of the app's three "add a row" composers (design criteria 2, 3, 4).
 *
 * ⚠️ **This header used to open "the ONE add-a-row affordance". That is not true and has not
 * been for some time** (corrected 2026-08-08). It replaced the *older* mix — the floating
 * AddFAB, the AddDivider line+dot, dashed "new" cards — but two other composers grew up
 * beside it, each with its own idea of which settings matter while you type:
 *   - **`components/PadTypeRow.tsx` + `QuickAddOptionsPanel`** — a bordered field, always
 *     open, over a wrapping grid of labelled option cells. Home's four cards, the Habits tab,
 *     the To-do timeline. This is the newest of the three and the one with a real settings
 *     hierarchy.
 *   - **`components/InlineAddItem.tsx`** — collapsed bar → a whole panel (name + catalog
 *     autocomplete + price + category chips + qty stepper + temporary toggle). Shopping and
 *     inventory only.
 *   - **this file** — collapsed `+ label` pill → input + Save/Delete, plus an `extras` slot
 *     and a `panel` slot. Plans, Health, Goals, Food, Medicine. (Catalogue left on
 *     2026-08-14 — its composer became a "+" beside the search field opening
 *     components/CatalogueAddSheet.tsx; see that file's header for why that list is the one
 *     where an inline composer never quite fit.)
 * **The fields are ALREADY converged** — all three draw the same field, and since 2026-08-16
 * (brief §8) that is a RECESSED WELL: a translucent black wash sunk into the card, no stroke at
 * rest, and — since 2026-08-26 (DESIGN_COMPARISON/19 phase 2, "text, borders and backgrounds
 * never glow; a field lights up only while FOCUSED") — a focus ring in the card's own
 * categorical colour plus a `getFieldGlow` halo **only once focused**, not at rest. `getFieldGlow`
 * carries the field's corner radius with it, so the light is always cut to the field's shape —
 * see that helper's doc. This one and `PadTypeRow` build the well from `getRecessedField`
 * directly; `InlineAddItem` gets it by passing
 * `recessed` to `FormControls`' `Input`, which is opt-in there for a measured reason — see that
 * prop's doc before assuming every field in the app should look like this (it should not; an
 * editor's fields sit on the backdrop, where a black wash on near-black is invisible),
 * and `panel` below takes the same `QuickAddOptionsPanel` node under the same
 * one-of-`extras`/`panel` contract as `PadTypeRow`'s prop of the same name. So "converge the
 * composers" is not the open work and shouldn't be re-proposed.
 *
 * What differs is the TIERING of settings. **This file now has a tier 3** (2026-09-05, session
 * R20.5, closing `DESIGN_COMPARISON/20-IMPLEMENTATION.md`'s phase 5 escalation): an optional
 * `onMore` prop, mirroring `PadTypeRow`'s contract exactly — same worded button
 * (`t.pad.moreOptions`, reused rather than a new string), same "fires for ANY press, including
 * an empty line" rule (a caller's handler must never no-op), same "the caller owns what commit
 * vs. hand-off means" split. Unlike `PadTypeRow` (which needs `DraftComposer` to own the draft
 * before it can hand `onMore` the typed text), `AddRow`'s `value` is already a controlled prop
 * from the caller, so `onMore` here receives the trimmed value directly — no wrapper needed.
 * See the `onMore` prop's own doc for the exact contract. Don't add a fourth composer.
 *
 * A two-state add control mounted at the bottom of (or within) whatever list/section it
 * feeds — so the add control stays visually connected to the thing it adds to (criterion 1).
 *
 * Two states (2026-07-19, "make + intuitive"): it now COLLAPSES to a labelled "+ <placeholder>"
 * bar by default instead of sitting as a permanent empty input (which read as clutter / an
 * unclear affordance). Tapping the bar EXPANDS it into an editable row — an autofocused input
 * plus two explicit buttons: a **Save** confirm (the old accent-fill button; disabled/recessed
 * until there's text) and a **Delete** discard (neutral "close") that drops the in-progress row.
 * Saving commits via onSubmit and collapses back to the "+" bar (discrete one-row-at-a-time);
 * Delete (or blurring an empty row) also collapses. Both bar and editing row share one fixed
 * ~44px container, so the swap is snappy with no layout jump.
 *
 * The confirm/Save button reads as inert while the input is empty — it IS disabled then
 * (submitting needs text), so it's a flat, recessed well (surfaceMuted + a neutral edge, no
 * shadow) rather than masquerading as a ready-to-tap control. Once there's text it becomes
 * raised and pressable-looking — fills with `accent` (default theme.good) + Shadow.button + a
 * uniform light edge, depth "toward the user". (2026-07-24: was a top-only border, which renders
 * as a stray arc/seam on a fully-rounded circle — switched to a uniform borderWidth all round,
 * matching IconButton's keycap-edge convention.) It defaults to a "+" glyph; callers whose row
 * already shows a +/− stepper in `extras` pass confirmIcon="checkmark" so two identical "+"
 * buttons never sit adjacent (criterion 6).
 *
 * Connections:
 *   Imports → constants/theme (BORDER_WIDTH, getRecessedField, getFieldGlow, FIELD_RADIUS —
 *             the collapsed bar's own shape, now that it carries no halo to supply it,
 *             FIELD_GLOW_CLEARANCE — the room the expanded, focused field keeps for its
 *             halo, …), lib/useAppTheme,
 *             lib/domainColor (badgeGlyphFor — keeps the focus ring visible on the well),
 *             lib/i18n, lib/haptics, components/PressableScale,
 *             components/ScreenScaffold (ScrollIntoViewContext), @expo/vector-icons
 *             (lib/screenColor left on 2026-08-16 — a recessed field has no resting stroke, so
 *             there is nothing left for the ambient screen hue to colour here)
 *   Used by → app/(tabs)/plans.tsx, app/(tabs)/health.tsx, app/health-log.tsx,
 *             components/GoalsEditor.tsx, components/FoodTab.tsx,
 *             components/MedicineSurface.tsx
 *             (re-measured 2026-08-08 — this list previously named shopping.tsx, habits.tsx
 *             and automations.tsx, none of which import this file: shopping uses
 *             InlineAddItem, habits uses PadTypeRow, and app/automations.tsx still exists
 *             but no longer draws an AddRow)
 *   Data    → none — presentational; fires onSubmit
 *
 * Edit notes:
 *   - **The collapsed "+" bar IS the field (2026-08-21, user report: the To-do tab's two
 *     composers, one card apart, were two different controls).** It carries the same recessed
 *     well and the same `FIELD_RADIUS` as the expanded input and as `components/PadTypeRow.tsx`,
 *     so tapping it changes only what is inside the box. **It no longer carries a resting halo**
 *     (2026-08-26, DESIGN_COMPARISON/19 phase 2) — a collapsed, unfocused bar is not a "field
 *     while focused", and it was measured as the single loudest lit surface in the app (up to
 *     nine glowing wells on a five-card screen while the tasks inside them carried none). It
 *     used to be a 1.5px `theme.border` outlined pill at `Radius.md` and 32px tall
 *     (2026-07-25, when the bar was bare text beside an icon and needed *a* container) — that
 *     report is still answered, by a stronger container: a well reads as contained without
 *     drawing an edge, which is what the 2026-08-18 blueprint pass asks of anything inside a
 *     card. Don't put the outline back; if the bar needs to read louder, it is the well's
 *     recess that moves, for every field at once.
 *   - Mount inside the section's Surface (like DisclosureRow) — do NOT wrap it in
 *     its own card, or the add row detaches from its list. **A bordered wrapper View around
 *     it is the same mistake with an extra edge** — `components/TodoSurface.tsx` had one
 *     (`addRowCard`, a 1px box with a 4px accent left bar) and it is what the 2026-08-21
 *     report was actually pointing at: two nested boxes and a coloured rail around a control
 *     that draws its own shape.
 *   - `accent` should come from lib/domainColor.getDomainColor(theme, domain).accent
 *     so the "+" bar glyph and the confirm fill match the screen's identity color.
 *   - Confirm/Delete targets are padded to ≥44px; the row itself is minHeight 44.
 *   - Collapse/expand is an instant content swap (both states share the ~44px row height), so
 *     there's no LinearTransition/Collapsible height animation to get wrong — the intuitive
 *     signal is the autofocus + the appearing Save/Delete buttons. PressableScale supplies the
 *     press haptic on the "+" bar; Save fires confirm() at the commit moment.
 *   - **Keyboard-avoidance (2026-07-13, fixes taps going dead; 2026-07-16 made row-relative)**:
 *     Android's default `windowSoftInputMode=resize` can leave this row hidden behind the
 *     keyboard once it opens (the viewport shrinks but nothing scrolls to compensate) — the
 *     input+confirm button silently become untappable. On focus (and on `keyboardDidShow`)
 *     this component hands the enclosing ScreenScaffold its OWN View node via
 *     ScrollIntoViewContext, which measures the row and lifts just it above the keyboard.
 *   - **⚠️ An empty row collapses on blur, and its OWN controls can cause that blur
 *     (2026-08-18) — see `internalPressRef`.** `app/(tabs)/plans.tsx`'s Whenever repeat cell opens a
 *     `showAppModal` picker (a React Native `<Modal>` takes window focus) and
 *     `components/FoodTab.tsx`'s `extras` are sibling TextInputs; either one blurred the name
 *     field, and on an untitled line the whole composer folded back to the "+" bar under the
 *     finger that was using it. A capture-phase responder on the `extras`/`panel`/button slots
 *     marks those touches as internal so the collapse is skipped. **Any new control in one of
 *     those slots relies on this** — keep new slots wrapped in a View that spreads
 *     `controlsResponderProps`.
 */
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme, useIsDark } from '@/lib/useAppTheme';
import { useT } from '@/lib/i18n';
import { confirm as hapticConfirm } from '@/lib/haptics';
import { BORDER_WIDTH, FIELD_GLOW_CLEARANCE, FIELD_RADIUS, FontSize, Fonts, Radius, Shadow, Spacing, contrastOn, getFieldGlow, getRecessedField, MIN_TAP_TARGET, HitSlop } from '@/constants/theme';
import { badgeGlyphFor } from '@/lib/domainColor';
import PressableScale from '@/components/PressableScale';
import Button from '@/components/Button';
import { ScrollIntoViewContext } from '@/components/ScreenScaffold';

type Props = {
  placeholder: string;
  value: string;
  onChangeText: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  /** Confirm-fill color when the input is non-empty (default theme.good). Also tints the "+" bar. */
  accent?: string;
  /** Icon on the confirm/Save button. Use "checkmark" when `extras` contains a +/− stepper. */
  confirmIcon?: keyof typeof Ionicons.glyphMap;
  /** Optional controls rendered between the input and the confirm button (e.g. a qty stepper). */
  extras?: React.ReactNode;
  /** The full-width labeled options panel (components/QuickAddOptionsPanel), rendered on its
   *  own line between the input and the Save/Delete row instead of inline — see
   *  components/PadTypeRow.tsx's `panel` prop for the full rationale. Pass one of `extras`/
   *  `panel`, not both. */
  panel?: React.ReactNode;
  /** Hairline top divider so the row reads as appended to the list above (default true).
   *
   * **Reviewed and KEPT in the 2026-08-10 pass — read this before deleting it.** It looks
   * like the last survivor of the 2026-08-09 `FieldDivider` cull, and it is not the same
   * thing. Those 14 lines were deleted because two sat directly UNDER a text field (making an
   * unbordered input read as floating over a rule) and the rest re-stated a card boundary the
   * 2026-08-05 reset had already given to borders. This one sits ABOVE a composer that draws
   * its own border, and it is already opt-IN in practice: of ten call sites, six pass
   * `false`, and the two that keep it pass a CONDITION — `app/(tabs)/plans.tsx`'s `!wrapped`
   * and `MedicineSurface`'s `medicines.length > 0` — i.e. it is drawn exactly when there is
   * a list above for the composer to be appended to, and suppressed when there isn't. That is
   * a working separator, not decoration, and neither of those two containers carries a `gap`
   * to fall back on.
   *
   * What DID change: it draws `theme.rule` now, not `theme.border`. `border` is the
   * 3:1-contrast token that marks where a CONTROL is (`constants/colors.ts`); a decorative
   * hairline between a list and the thing below it is precisely what `rule` was split out
   * for, and this was the app's last consumer still confusing the two outside `PadSheet`.
   */
  showDivider?: boolean;
  /**
   * Open this row and focus it because something OUTSIDE it put text in `value` — currently
   * only a note's "Send it to…" prefill (lib/prefill.ts). Pass the arriving text; the row
   * expands whenever this changes to a non-empty string, and ignores it otherwise.
   *
   * It has to be its own prop rather than "expand whenever `value` is non-empty": `commit()`
   * deliberately collapses back to the "+" bar after each save, and a caller that leaves the
   * committed text in `value` would re-open the row every time it was used.
   */
  expandSignal?: string;
  /**
   * Keep the field open and focused after a commit instead of collapsing to the "+" bar.
   *
   * One caller: To-do's Plan mode (`components/TodoSurface.tsx`). See `commit()` for why this is
   * opt-in rather than the default — the discrete behaviour is deliberate, and this is the one
   * situation that asks for the opposite.
   */
  stayOpen?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /**
   * Tier 3 — an optional "More options" button that hands the typed line to a fuller editor
   * instead of just saving it here. Mirrors `PadTypeRow`'s `onMore` contract exactly:
   *   - **Fires for ANY press, including an empty line** — deliberately NOT gated on `active`
   *     the way the confirm button is. The button is visible as soon as the row is expanded, so
   *     a handler wired here MUST always produce something visible; if there is genuinely
   *     nothing to open for a surface, pass no `onMore` at all rather than a handler that can
   *     no-op.
   *   - Receives the trimmed `value` directly (`AddRow`'s draft is already the caller's own
   *     controlled state, unlike `PadTypeRow`, which needs `DraftComposer` to own the draft
   *     first).
   *   - The caller decides whether this also commits — some surfaces want "save, then open the
   *     full editor on the saved row"; others want "open the editor on an unsaved draft". This
   *     component only renders the button, fires the callback with the current text, and
   *     collapses back to the "+" bar (the tier-3 hand-off leaves this surface for a full
   *     editor, same reasoning as `commit`'s reset — including when `stayOpen` is set, since
   *     handing off to an editor is not "another line in the same batch").
   */
  onMore?: (text: string) => void;
  /** Label for the `onMore` button. Defaults to `t.pad.moreOptions` — the same string
   *  `PadTypeRow` already uses, reused rather than duplicated. */
  moreLabel?: string;
};

export default function AddRow({
  placeholder,
  value,
  onChangeText,
  onSubmit,
  disabled,
  accent,
  confirmIcon = 'add',
  extras,
  panel,
  showDivider = true,
  expandSignal,
  stayOpen,
  accessibilityLabel,
  style,
  onMore,
  moreLabel,
}: Props) {
  const theme = useAppTheme();
  const isDark = useIsDark();
  const t = useT();
  const active = value.trim().length > 0 && !disabled;
  const fill = accent ?? theme.good;
  // The recessed well and its focus colour — same helpers, same reasoning as
  // components/PadTypeRow.tsx (2026-08-16, brief §8). `useScreenColor()` was read here for the
  // resting border and is no longer needed: a recessed field has no resting stroke.
  const recess = getRecessedField(theme.surface, isDark);
  const focusHue = badgeGlyphFor(fill, recess.composite, isDark);

  // Collapsed by default: a "+ <placeholder>" bar. Tapping it expands into the editing row.
  const [expanded, setExpanded] = useState(false);
  // Drives the field's focus border (2026-08-05). `isFocusedRef` below can't: a ref change
  // doesn't re-render, and the border has to repaint the moment focus lands.
  const [focused, setFocused] = useState(false);

  // Scroll THIS row above the keyboard once it opens, but only while THIS row's input is
  // the one focused (a screen may have other, unrelated inputs elsewhere that shouldn't
  // trigger it). We hand the scaffold this row's own View node so it lifts just this row —
  // correct whether the row is last-in-list or mid-list. See ScreenScaffold's
  // ScrollIntoViewContext doc for why this is needed.
  const scrollIntoView = useContext(ScrollIntoViewContext);
  const rowRef = useRef<View>(null);
  const inputRef = useRef<TextInput>(null);
  const isFocusedRef = useRef(false);
  useEffect(() => {
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      if (isFocusedRef.current) scrollIntoView?.(rowRef.current);
    });
    return () => sub.remove();
  }, [scrollIntoView]);

  const containerStyle = [
    styles.row,
    // The room this row's halo needs, reserved by the row itself — see the same style in
    // components/PadTypeRow.tsx. Both of this component's states wear a `getFieldGlow`
    // (the collapsed "+" bar as much as the expanded field), and both were mounted flush
    // against the card body's clip, so both had their light cut off at the sides.
    styles.glowClearance,
    showDivider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.rule },
    disabled && styles.gated,
    style,
  ];

  function expand() {
    setExpanded(true);
    // Focus on the next frame — the input mounts this render, so it isn't focusable yet.
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  // A prefill arriving from another screen: open the row on the user's behalf, since they
  // never tapped the "+" bar themselves and the text they just wrote would otherwise be
  // sitting invisibly behind it. Guarded by a ref rather than by `expanded`, so a manual
  // collapse doesn't immediately re-open on the same signal. Body is expand()'s two lines
  // inlined — calling it would put an unstable function in this effect's dependencies.
  const seededWith = useRef('');
  useEffect(() => {
    const seed = expandSignal ?? '';
    if (!seed || seededWith.current === seed) return;
    seededWith.current = seed;
    setExpanded(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [expandSignal]);

  /**
   * Set when a touch starts on one of this row's OWN controls, so the blur that touch causes
   * doesn't collapse the row (2026-08-18). Same mechanism, and the same bug, as
   * components/PadTypeRow.tsx's ref of the same name — read that one's note first.
   *
   * `onBlur` collapses an EMPTY row back to the "+" bar, deliberately, so a stray tap doesn't
   * strand an open blank input. But pressing a control that belongs to this row is not a tap
   * elsewhere: it is part of writing the line. Two of this component's own slots steal the
   * field's focus and so hit that branch — `app/(tabs)/plans.tsx`'s Whenever repeat cell opens a
   * picker through `showAppModal`, i.e. a React Native `<Modal>`, which takes window focus;
   * and `components/FoodTab.tsx`'s `extras` are sibling TextInputs, so focusing one blurs the
   * name. In both cases the whole composer folded away under the finger that was using it, and
   * whatever the control did landed on a row that no longer existed.
   *
   * A capture-phase responder check gets the flag set before the blur fires on both platforms,
   * and returning false leaves the child free to handle the touch as usual. `onFocus` clears
   * it, so the flag can never leak into a later, genuine tap-away.
   */
  const internalPressRef = useRef(false);
  const controlsResponderProps = {
    onStartShouldSetResponderCapture: () => {
      internalPressRef.current = true;
      return false;
    },
  };

  function collapse() {
    onChangeText('');
    setExpanded(false);
  }

  function commit() {
    if (!active) return;
    onSubmit();
    hapticConfirm();
    // ⚠️ **`stayOpen` is Plan mode, and it inverts the rule above rather than bending it.**
    // The default is discrete — one row at a time, back to the "+" bar after each save — because
    // a composer that stays open is a form, and capture should cost one gesture and then get out
    // of the way. Plan mode is the case where the user has said the opposite: they are writing a
    // BATCH, and re-opening the bar between every line is the whole friction. So the field stays
    // and refocuses, and nothing else about the composer changes.
    if (stayOpen) {
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }
    setExpanded(false); // discrete: back to the "+" bar after each save
  }

  // ── Collapsed: labelled "+ <placeholder>" bar ──
  if (!expanded) {
    return (
      <View ref={rowRef} style={containerStyle} pointerEvents={disabled ? 'none' : 'auto'}>
        <PressableScale
          // The SAME well the expanded field is (2026-08-21). It was a 1.5px outlined pill on
          // `theme.border`, so a composer changed shape the moment you tapped it — an outlined
          // box before, a recessed glowing field after — and inside a card that outline was a
          // second edge around a control the card already contained. One recess, one radius,
          // from the same helpers the field uses, so the two states differ only by what is
          // inside them.
          //
          // ⚠️ NO GLOW HERE (2026-08-26, DESIGN_COMPARISON/19 phase 2, "text, borders and
          // backgrounds never glow — only a FOCUSED field lights up"). This bar is neither
          // text, a border nor a background — but it is also not a field with focus; it is the
          // collapsed, unfocused rest state of a composer, and it was the single loudest thing
          // in the app for it: up to nine lit wells on a five-card screen while the actual TASK
          // rows carried none. `getFieldGlow` is applied to the expanded input below, gated on
          // `focused` — this bar stays unlit until it is tapped open.
          style={[
            styles.addBar,
            { borderRadius: FIELD_RADIUS },
            { backgroundColor: recess.paint, borderColor: 'transparent' },
          ]}
          onPress={expand}
          disabled={disabled}
          scaleTo={0.97}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? placeholder ?? t.a11yAdd}
        >
          <View style={[styles.addBarChip, { backgroundColor: fill }]}>
            <Ionicons name="add" size={16} color={contrastOn(fill)} />
          </View>
          <Text style={[styles.addBarLabel, { color: theme.textMuted }]} numberOfLines={1}>
            {placeholder}
          </Text>
        </PressableScale>
      </View>
    );
  }

  const inputField = (
    <TextInput
      ref={inputRef}
      style={[
        styles.input,
        // The halo. Unlike PadTypeRow this field has no wrapper View of its own to hang it on,
        // so it goes on the TextInput — where a `boxShadow` renders less reliably on Android.
        // That is acceptable HERE and only because the border below carries the FOCUS state on
        // its own: the glow is reinforcement, and rule 18 is satisfied without it.
        // Lit only while FOCUSED (reversed 2026-08-26, DESIGN_COMPARISON/19 phase 2 — was
        // "always lit, stepping `soft` → `strong` on focus" from the 2026-08-16 "tactile glow"
        // polish pass, which is exactly the resting-halo pattern that pass is a reversal of).
        // `getFieldGlow` (2026-08-19) hands out the halo AND the radius it is cut to, so a
        // field's light can never be a different shape from the field — see its doc for the
        // square-halo bug that produced it. Unfocused, this resolves to `null`, so
        // `styles.input`'s own borderRadius carries the shape instead (restated below,
        // matching `FIELD_RADIUS` — see the collapsed bar above for the same number).
        focused ? getFieldGlow(fill, 'strong') : { borderRadius: FIELD_RADIUS },
        {
          color: theme.text,
          // ── Recessed, not raised (2026-08-16, brief §8) ────────────────────────────────
          // The same well components/PadTypeRow.tsx sinks into, from the same helper, so the
          // app's composers stay one control — read that file's note for why this reverses
          // the 2026-08-06 "text-boxes are too grey" fix rather than contradicting it.
          backgroundColor: recess.paint,
          // No stroke at rest; the card's categorical colour on focus, walked toward the
          // ground by `badgeGlyphFor` only as far as legibility on the well requires (a no-op
          // in dark, load-bearing in light — see PadTypeRow). Transparent rather than
          // zero-width so focusing cannot reflow the field.
          borderColor: focused ? focusHue : 'transparent',
        },
      ]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={theme.textMuted}
      returnKeyType="done"
      onSubmitEditing={commit}
      editable={!disabled}
      onFocus={() => {
        setFocused(true);
        isFocusedRef.current = true;
        // A fresh focus starts the "will the next blur be internal?" question over, so the
        // flag can't leak from an earlier control press into a genuine tap-away.
        internalPressRef.current = false;
        // Covers the keyboard-already-open case (switching focus to this input doesn't
        // re-fire keyboardDidShow); the listener above covers the keyboard-opening-fresh
        // case. Harmless to call both — scrollIntoView() is idempotent.
        scrollIntoView?.(rowRef.current);
      }}
      onBlur={() => {
        setFocused(false);
        isFocusedRef.current = false;
        // A press on this row's own controls is part of writing the line, not a tap
        // elsewhere — see internalPressRef. Consume the flag either way, so the next genuine
        // blur still collapses.
        if (internalPressRef.current) {
          internalPressRef.current = false;
          return;
        }
        // Blurring an empty row backs out of the add — collapse to the "+" bar so we don't
        // strand an open empty input. A row with text stays open (the user is mid-entry).
        if (value.trim().length === 0) setExpanded(false);
      }}
    />
  );

  const discardButton = (
    <PressableScale
      style={styles.discard}
      onPress={collapse}
      hitSlop={HitSlop.base}
      scaleTo={0.9}
      accessibilityRole="button"
      accessibilityLabel={t.a11yDiscardRow}
    >
      <Ionicons name="close" size={18} color={theme.textMuted} />
    </PressableScale>
  );

  // Worded, and fires for ANY press including an empty line — mirroring PadTypeRow's onMore
  // exactly (see the prop's doc). Deliberately NOT gated on `active`: the caller's handler opens
  // an editor rather than saving, so an empty line is a valid press, not a disabled one.
  const moreButton = onMore ? (
    <Button
      label={moreLabel ?? t.pad.moreOptions}
      onPress={() => {
        const text = value.trim();
        onMore(text);
        // The tier-3 hand-off leaves this surface for a full editor — same reset as commit(),
        // and unconditionally (even with stayOpen): handing a line to an editor is not another
        // line in the same batch.
        setExpanded(false);
      }}
      variant="secondary"
      size="sm"
      icon="options-outline"
    />
  ) : null;

  const confirmButton = (
    <PressableScale
      style={[
        styles.confirm,
        // Raised & pressable-looking ONLY when there's text to submit: real fill + button
        // shadow + a uniform light edge so it reads as lifted toward the user. While the input
        // is empty the button is inert (disabled — submitting needs text), so it drops all of
        // that and reads as a flat, recessed well (surfaceMuted + a neutral edge, no shadow) to
        // signal "type something first" instead of masquerading as a ready-to-tap control.
        active && Shadow.button,
        {
          backgroundColor: active ? fill : theme.surfaceMuted,
          borderColor: active ? 'rgba(255,255,255,0.5)' : theme.border,
        },
      ]}
      onPress={commit}
      disabled={!active}
      hitSlop={HitSlop.base}
      scaleTo={0.9}
      haptic={false}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? t.a11yAdd}
    >
      <Ionicons name={confirmIcon} size={18} color={active ? contrastOn(fill) : theme.textMuted} />
    </PressableScale>
  );

  // ── Expanded, panel design: input alone, the labeled options panel below it, then
  // Save/Delete right-aligned below that — see the `panel` prop's doc for why this is a
  // separate layout from the inline `extras` row (components/PadTypeRow.tsx's own `panel`
  // branch is the same shape). ──
  if (panel !== undefined) {
    return (
      <View ref={rowRef} style={[containerStyle, styles.column]} pointerEvents={disabled ? 'none' : 'auto'}>
        <View style={styles.row}>{inputField}</View>
        <View style={styles.panelSlot} {...controlsResponderProps}>{panel}</View>
        <View style={styles.panelButtonRow} {...controlsResponderProps}>
          {moreButton}
          {discardButton}
          {confirmButton}
        </View>
      </View>
    );
  }

  // ── Expanded: editable row + Save + Delete ──
  return (
    <View
      ref={rowRef}
      style={containerStyle}
      pointerEvents={disabled ? 'none' : 'auto'}
    >
      {inputField}
      {/* Wrapped so the capture-phase responder has something to sit on — the extras are
          fixed-width siblings and the wrapper repeats the row's own direction/gap, so this is
          layout-neutral. Without it, focusing one of FoodTab's amount/unit/price inputs blurs
          the name field and folds the whole row away. See internalPressRef. */}
      {extras !== undefined ? (
        <View style={styles.extrasSlot} {...controlsResponderProps}>
          {extras}
        </View>
      ) : null}
      <View style={styles.trailingSlot} {...controlsResponderProps}>
        {moreButton}
        {discardButton}
        {confirmButton}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // See components/PadTypeRow.tsx's copy for why a field reserves its own halo's room. On the
  // outermost view only: the panel layout draws `styles.row` again as its inner line.
  glowClearance: { paddingHorizontal: FIELD_GLOW_CLEARANCE },  // vertical room is already `styles.row`'s own Spacing.sm padding, which is the same number
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    minHeight: MIN_TAP_TARGET,
  },
  addBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    // The expanded field's height, not 32 — the two states share this container, so a shorter
    // bar made the row jump on every tap. Also the tap-target rung.
    minHeight: MIN_TAP_TARGET,
    // Field weight, resting colour transparent, radius `FIELD_RADIUS` (inline, alongside this
    // style) — i.e. exactly `styles.input` below. The 2026-07-25 report this replaces ("the +
    // row read as floating text next to an icon") is still answered: the affordance is
    // contained by the WELL now, which is a stronger container than the outline was, and the
    // same one the field uses. No halo at rest (2026-08-26) — see the call site's note.
    borderWidth: BORDER_WIDTH.field,
  },
  addBarChip: {
    width: 24,
    height: 24,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBarLabel: {
    flex: 1,
    fontSize: FontSize.sm,
    fontFamily: Fonts.regular,
  },
  input: {
    flex: 1,
    // react-native-web renders this as a plain <input>, which carries a browser-default
    // intrinsic min-width (~170px) that `flex:1` alone doesn't override — the row's other
    // children (discard/confirm, plus whatever `extras` a caller passes) would get pushed
    // outside the card whenever their combined width + that intrinsic minimum exceeded the
    // row (found 2026-07-24 wiring PlanTaskCard/HomeShoppingCard's quick-add extras — the
    // confirm button silently rendered off-card). No effect on native, where 0 is already
    // the default.
    minWidth: 0,
    // A real bordered field (2026-08-05), matching components/PadTypeRow.tsx and
    // components/FormControls.tsx's `Input` — one field shape in the app. It used to be a
    // bare line: no border, no fill, no focus state, so an expanded add row read as a caret
    // floating on the card. Same class of bug as the "+ New task" bar being bare text before
    // its 2026-07-25 pill, and the same fix. Colours are applied inline (they need the theme).
    minHeight: MIN_TAP_TARGET,
    // Same weight as every other field-rung border (PadTypeRow's composer, PadSheet's row
    // boxes, QuickAddOptionRow's cells) — card design reset, 2026-08-05.
    borderWidth: BORDER_WIDTH.field,
    // No borderRadius here — the focused/unfocused branch above supplies it inline (via
    // `getFieldGlow` when lit, via a bare `{ borderRadius: FIELD_RADIUS }` when not), so the
    // field and its light are cut to one shape by construction whichever branch is live
    // (2026-08-19; branch added 2026-08-26).
    paddingHorizontal: Spacing.sm,
    // ⚠️ **`FontSize.md`, matching the other two composers (consistency audit, 2026-08-21).**
    // This was `FontSize.sm` (15) while components/PadTypeRow.tsx and FormControls' `Input` —
    // the two fields this one is documented as converged with — both use `md` (17). On the
    // To-do tab the two composers sit one card apart, so the app rendered the same control at
    // two sizes on one screen. The fill, border, radius and glow were already shared; the type
    // size was the last thing left disagreeing.
    fontSize: FontSize.md,
    fontFamily: Fonts.regular,
    paddingVertical: Spacing.xs,
  },
  discard: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirm: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  gated: { opacity: 0.45 },
  // Panel layout (`panel` prop): a column instead of the single inline expanded row.
  column: { flexDirection: 'column', alignItems: 'stretch', gap: Spacing.xs },
  // Both repeat `row`'s own direction/gap so wrapping their children for the capture-phase
  // responder (see internalPressRef) doesn't move anything.
  extrasSlot: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  trailingSlot: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  panelSlot: { width: '100%' },
  panelButtonRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: Spacing.xs },
});
