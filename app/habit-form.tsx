/**
 * habit-form.tsx — add / edit a habit
 *
 * Sub-screen (Decision 001 tier='sub') for one habit: icon, title, category, daily
 * goal, recurrence, an optional child-profile assignment, and the three-mode daily
 * reminder picker (Once / Several times / Every…, Decision 016). An `id` route param
 * switches it to edit mode (with delete).
 *
 * **Delete has no confirm dialog (2026-08-01)** — it used to open a modal ("This cannot
 * be undone."), which is no longer true: useHabitStore.remove() is a soft-delete and
 * app/(tabs)/habits.tsx shows an inline "ghost" row with a restore action for a few seconds
 * after landing back on the list (lib/useGhostTimeout.ts + components/GhostRow.tsx). Same
 * "undo, not confirm" call already made for tasks (see useTaskStore.remove()'s doc).
 *
 * **Field order + labelling (2026-07-26 clarity pass, maintainer-specified)**:
 * Name → For → **Reminder** (optional) → Energy → Goal → More options → Delete · Discard · Save.
 *   - A habit is recurring BY DEFINITION, so there is no repeat switch — unlike a task,
 *     the only question is *which days*. The picker label was "Interval", which named
 *     nothing; it's now "How often" (`t.habitHowOften`).
 *   - **Most of the time logic is skipped by default** (maintainer: "habits should just be
 *     every day with today as start by default... we skip most of the time logic"). The
 *     schedule — How often + its weekday/monthly options + Times per day — lives inside
 *     "More options" alongside icon/category, because the default (every day, 1x, starting
 *     the day you create it) is already right for most habits. There's no start-date field
 *     at all: a habit simply starts existing when you add it (`createdAt`).
 *   - The collapsed disclosure shows a live one-line summary (`scheduleSummary`, e.g.
 *     "Daily · 1x") so skipping the schedule never means not knowing what it's set to.
 *   - Picking Weekly seeds today's weekday, and `toggleWeekDay` refuses to empty the set:
 *     lib/habitRecurrence.ts reads zero days as "every day", so an empty chip row would
 *     silently mean the opposite of what it looks like.
 *   - `t.habitNotification` ("Daily reminder") no longer labels anything — the section is
 *     `t.habitReminderLabel` ("Reminder", since a habit can be weekly/monthly) and the
 *     single-mode time field is `t.habitReminderTimeLabel` ("Time"). The key is kept in
 *     lib/i18n.ts for other callers.
 *   - **The reminder toggle is a bell icon, not a Switch (2026-08-06)** — quiet grey
 *     (`notifications-off-outline`) when off, coloured (`notifications`) when on, same
 *     `notificationEnabled` boolean and same effect as before: on reveals the mode/time
 *     fields below, off hides them and save() writes an empty `notificationTimes`. This was
 *     a pure restyle — the maintainer's call was explicitly NOT to split "time" and
 *     "notification" into two independent concepts, so there is still exactly one switch
 *     here, just drawn differently.
 *   - Energy is ONE signed stepper (`t.energyGiveTakeLabel`), not a switch plus a value:
 *     0 already meant "no effect" to lib/energy.ts, so `energyEnabled` is derived in save().
 *     It is not gated on a setting either — Energy stopped being a toggle the same day.
 *   - Save/Discard/Delete is the same icon+label row components/TaskCard.tsx uses, so
 *     making a habit and making a task end identically. The header keeps a save button but
 *     it reads "✓ Save" — a bare checkmark didn't say what it did.
 *
 * **Field dividers are GONE (2026-08-09); Opt tags stay.** Hairline `FieldDivider`s used to
 * separate every field block; the component is deleted app-wide and `styles.content`'s
 * `gap: Spacing.lg` does the separating, per the 2026-08-05 card reset's "separate with
 * boundaries, not with lines between things". For/Energy/Goal/
 * the whole "More options" disclosure (How often, Daily goal, Icon, Category — all four
 * already sensible-default fields per the field-order note above) carry
 * `OptionalTag`/`Input`'s `optional` prop — only Title actually blocks save().
 *
 * Build/break kind and the cue→craving→response→reward "atomic habits" steps were
 * removed (habits are now simple, task-shaped) — `kind` is written as 'neutral' and the
 * step columns are saved empty; the DB columns are retained (never dropped).
 *
 * Connections:
 *   Imports → components/ScreenScaffold, components/Surface, components/FormControls,
 *             components/Collapsible (animated "More options" disclosure),
 *             components/HabitIcon,
 *             components/PressableScale, components/Stepper, components/GoalPicker (gated on
 *             settings.featureGoals), components/OptionalTag,
 *             lib/haptics, lib/i18n, lib/useAppTheme, store/useHabitStore (+ loadHabitHistory),
 *             lib/habitStrength (the strength row), store/useSettingsStore
 *   Used by → Expo Router route "/habit-form"; reached from app/(tabs)/habits.tsx (its own
 *             bottom-nav tab as of 2026-07-23 — was embedded in health.tsx before that;
 *             each habit card's settings-gear IconButton, 2026-07-21 — replaced the old
 *             long-press-to-edit gesture)
 *   Data    → useHabitStore (habits table) via add/update/remove; toggling the notification
 *             (or editing its recipe) reschedules the habit's reminders through the store
 *
 * Edit notes:
 *   - **`params.notificationEnabled`/`params.notificationTime` (2026-08-26)** — the Habits
 *     tab's quick-add "Remind" option (`components/HabitsSurface.tsx`, phase 7 of
 *     DESIGN_COMPARISON/19-IMPLEMENTATION.md) seeds these the same way it already seeded
 *     `dailyGoal`/`recurrence`/`energy`: CREATE-mode only, ignored once `existing` is set,
 *     nothing written until Save.
 *   - All visible strings go through useT(); colour theme comes from useAppTheme().
 *   - **Recurrence (2026-07-20)**: Daily/Weekly/Monthly/Flexible picker, matching
 *     lib/habitRecurrence.ts's habitOccursOn. Weekly saves `recurrenceDays` as the
 *     selected weekday indices (same dayLabels-driven chip picker as task-form.tsx's
 *     weekly recurrence); Monthly saves it as a single-element `[dayOfMonth]` (1–28,
 *     via Stepper). 'one-time' stays out of the picker — habits.tsx currently treats
 *     it identically to 'daily' with no distinct behaviour, so exposing it would be a
 *     no-op that reads as broken.
 *   - **`recurrenceInterval` (2026-08-11) — "every N days/weeks"**: a Stepper under How
 *     often, shown only for Daily/Weekly (Monthly/Flexible ignore it), seeded from
 *     `existing.recurrenceInterval` in edit mode or `params.recurrenceInterval` in create
 *     mode (the quick-add's own repeat cell — components/HabitRecurrenceCells.tsx — hands
 *     this over via lib/useHabitRecurrenceDraft.ts's `toParams()`). `scheduleSummary` grows a
 *     middle segment once it's >1 ("Mo We Fr · every 2 weeks · 2x"). The actual due-today
 *     decision is entirely lib/habitRecurrence.ts's job — this screen only collects the
 *     number.
 *   - **'weekly-flexible' (2026-07-22, "Flexible")**: "N times this week, any day" —
 *     due every day (no weekday chips shown), met once the week's cumulative logged
 *     count reaches the goal. Reuses the `dailyGoal` field as a per-week target in
 *     this mode (only its label switches to habitWeeklyGoal) rather than adding a new
 *     DB column — see lib/habitRecurrence.ts.
 *   - **Keyboard fix (2026-07-20)**: the whole screen is wrapped in a `KeyboardAvoidingView`
 *     (iOS `padding` only — Android already resizes the window via
 *     `windowSoftInputMode=resize`, so a second RN-level shrink would double up and misplace
 *     content, see ScreenScaffold's header note). Fixes the title input (and any lower field,
 *     e.g. the notification start/end times) being covered by the keyboard on iOS, since
 *     ScreenScaffold itself has no keyboard-avoidance for a plain sub-screen ScrollView (only
 *     components/AddRow.tsx's `ScrollIntoViewContext` handles that, for list-row inputs).
 *   - **Decision 016 Q2 (drop mirror)**: no `notificationTime` field anywhere in this
 *     form or its save payload — `notificationTimes` is the sole source of truth.
 *   - **Decision 016 Q3 (recipe columns, 3B-ii)**: `reminderMode`/`reminderCount`/
 *     `reminderIntervalMin`/`reminderStart`/`reminderEnd` are saved alongside
 *     `notificationTimes` so re-opening a habit restores the exact mode that created it,
 *     instead of inferring "Several times" for anything with >1 saved time. Only the
 *     fields relevant to the current mode are persisted (others null) — see save().
 *     Legacy habits (or ones saved before this session) have `reminderMode === null` and
 *     fall back to the old length-based inference.
 *   - Essentials shown by default (2026-07-21, tester feedback "most important settings
 *     hidden"); reordered and trimmed 2026-07-26 (see the field-order block above). The
 *     "more options" disclosure (t.habits.moreOptions/fewerOptions) now holds the schedule
 *     as well as icon/category, and carries a one-line summary + hint so it isn't a
 *     mystery box. Note this partly reverses the 2026-07-21 change, deliberately: that
 *     pass promoted Recurrence/Daily goal on the theory they were the most load-bearing
 *     settings, but with sensible every-day defaults most people never need to touch them.
 *   - No TimePickerWheel (never ported into this repo, same precedent as task-form.tsx) —
 *     every time field is a plain FormControls.Input (HH:MM text).
 *   - **Style consistency pass (2026-07-21)**: the daily-goal and reminder-count steppers
 *     now use the shared `Stepper` component (already used here for energy/monthDay)
 *     instead of hand-rolled −/+ circles, and the chip/dayChip/iconBtn pill selectors all
 *     got a `theme.border` (active: `theme.accent`) outline to match the "raised keycap"
 *     border convention IconButton/Surface use elsewhere — the flat, borderless fills
 *     read as visually inconsistent with the rest of the app. `dayChip` also switched from
 *     a fixed 44px circle + wrap to `flex:1`/`aspectRatio:1` so all 7 weekday chips fit on
 *     one row (was dropping "Sø" to its own row on typical phone widths) — same fix applied
 *     to task-form.tsx's identical weekly picker. The recurrence-picker label was renamed
 *     from "Resets"/"Nullstilles" to "Interval"/"Intervall" — "Resets" read as a settings
 *     action, not a description of the Daily/Weekly/Monthly cadence picker below it.
 */
import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  useHabitStore,
  HabitCategory,
  HabitRecurrence,
  HabitReminderMode,
  loadHabitHistory,
} from '@/store/useHabitStore';
import { habitStrength, strengthLevel } from '@/lib/habitStrength';
import { useSettingsStore } from '@/store/useSettingsStore';
import { SHARING_VISIBLE } from '@/lib/sharingVisibility';
import { usePeopleStore } from '@/store/usePeopleStore';
import PersonChip from '@/components/PersonChip';
import { personColor } from '@/lib/personColor';
import { useAppTheme, useScaledStyles } from '@/lib/useAppTheme';
import { useT } from '@/lib/i18n';
import { dayOfWeekMon0, todayStr } from '@/lib/date';
import { energyStepperValue, energyFieldsFromStepper } from '@/lib/energy';
import { tap, heavy } from '@/lib/haptics';
import CenterModalScreen from '@/components/CenterModalScreen';
import Surface from '@/components/Surface';
import { Input, SegmentedControl } from '@/components/FormControls';
import { GoalPicker } from '@/components/GoalPicker';
import HabitIcon, { HABIT_ICON_NAMES } from '@/components/HabitIcon';
import PressableScale from '@/components/PressableScale';
import ReminderBell from '@/components/ReminderBell';
import Stepper from '@/components/Stepper';
import Collapsible from '@/components/Collapsible';
import OptionalTag from '@/components/OptionalTag';
import { AspectRatio, FontSize, Fonts, Radius, Spacing, HitSlop } from '@/constants/theme';

const INTERVAL_OPTIONS = [30, 60, 90, 120, 180, 240];
const HABIT_RECURRENCES: HabitRecurrence[] = ['daily', 'weekly', 'monthly', 'one-time', 'weekly-flexible'];

function hhmmToMin(s: string): number {
  const [h, m] = s.split(':').map((n) => parseInt(n, 10));
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

function minToHhmm(min: number): string {
  const v = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
}

/**
 * Turn the reminder inputs into the concrete list of HH:MM times we store.
 *   single   → just the picked time
 *   count    → N times evenly spaced across [start, end] (inclusive)
 *   interval → one every `intervalMin` from start up to end
 * An inverted window (end before start) collapses to a single reminder at start
 * (Decision 016 Q5, ratified shipped default).
 */
function computeReminderTimes(
  mode: HabitReminderMode,
  single: string,
  count: number,
  intervalMin: number,
  start: string,
  end: string
): string[] {
  if (mode === 'single') return [single];
  const s = hhmmToMin(start);
  const e = hhmmToMin(end);
  if (e <= s) return [minToHhmm(s)];
  if (mode === 'count') {
    const n = Math.max(1, count);
    if (n === 1) return [minToHhmm(s)];
    const step = (e - s) / (n - 1);
    return Array.from({ length: n }, (_, i) => minToHhmm(s + step * i));
  }
  const step = Math.max(15, intervalMin);
  const times: string[] = [];
  for (let t = s; t <= e && times.length < 24; t += step) times.push(minToHhmm(t));
  return times.length ? times : [minToHhmm(s)];
}

export default function HabitForm() {
  const router = useRouter();
  /**
   * `title`/`energy`/`recurrence`/`recurrenceInterval`/`recurrenceDays`/`dailyGoal` are
   * CREATE-mode seeds (2026-08-05; the four recurrence ones added 2026-08-11), handed over
   * by the quick-add's "More options" button on Home's habits card and on the Habits tab —
   * see lib/useHabitRecurrenceDraft.ts's `toParams()`. They only seed the initial state —
   * nothing is written until Save — so backing out of this screen leaves no habit behind.
   * That is the whole reason the quick-add stopped creating-then-navigating: it made the
   * button dead on an empty line. Ignored entirely when `id` is set, since an existing
   * habit's own values win.
   */
  const params = useLocalSearchParams<{
    id?: string;
    childName?: string;
    title?: string;
    energy?: string;
    recurrence?: string;
    recurrenceInterval?: string;
    recurrenceDays?: string;
    dailyGoal?: string;
    // Reminder seeds (2026-08-26, phase 7's "Remind" quick-add option) — same shape as the
    // recurrence seeds above: they only seed initial state, nothing is written until Save.
    notificationEnabled?: string;
    notificationTime?: string;
  }>();
  const isEdit = !!params.id;

  // Validate/parse the recurrence seeds once, up front — a router param is just a string, and
  // this screen is also reachable by hand-typed deep link, so nothing here is trusted blindly.
  const paramRecurrence: HabitRecurrence | undefined =
    params.recurrence && (HABIT_RECURRENCES as string[]).includes(params.recurrence)
      ? (params.recurrence as HabitRecurrence)
      : undefined;
  const paramRecurrenceDays: number[] = (() => {
    try {
      const parsed = JSON.parse(params.recurrenceDays ?? '[]');
      return Array.isArray(parsed) ? parsed.filter((n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)) : [];
    } catch {
      return [];
    }
  })();
  const paramDailyGoal = Number(params.dailyGoal);
  const paramRecurrenceInterval = Number(params.recurrenceInterval);

  const habits = useHabitStore((s) => s.habits);
  const addHabit = useHabitStore((s) => s.add);
  const updateHabit = useHabitStore((s) => s.update);
  const removeHabit = useHabitStore((s) => s.remove);
  // Re-read the habit's history when today's taps change (the store's 35-day window is fresh;
  // the full history comes from loadHabitHistory, lib/habitStrength.ts needs both).
  const recentLogs = useHabitStore((s) => s.logs);
  const people = usePeopleStore((s) => s.people);
  // People/family is part of the sharing surface that's hidden while the single-user basics
  // are reworked (2026-08-05) — see lib/sharingVisibility.ts. The setting keeps its stored
  // value and every person row stays in the DB, so an existing multi-person setup returns
  // intact when the switch flips back; only the UI stands down.
  const peopleModeEnabled = useSettingsStore((s) => s.peopleModeEnabled) && SHARING_VISIBLE;
  const featureGoals = useSettingsStore((s) => s.featureGoals);
  // Energy is a real toggle again (2026-07-31) — gates the energy stepper below. The stored
  // energyValue is left alone while off, so turning it back on restores it.
  const energySystemEnabled = useSettingsStore((s) => s.energySystemEnabled);

  const theme = useAppTheme();
  const t = useT();
  const styles = useScaledStyles(baseStyles);

  const existing = isEdit ? habits.find((h) => h.id === params.id) : undefined;
  const strength = useMemo(
    () => (existing ? habitStrength(existing, loadHabitHistory(existing.id), todayStr()) : null),
    // recentLogs: a tap elsewhere while this is open re-reads the history.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [existing, recentLogs],
  );

  const [title, setTitle] = useState(existing?.title ?? params.title ?? '');
  const [icon, setIcon] = useState(existing?.icon ?? 'ellipse-outline');
  const [category, setCategory] = useState<HabitCategory>(existing?.category ?? 'other');
  const [dailyGoal, setDailyGoal] = useState(
    existing?.dailyGoal ?? (Number.isFinite(paramDailyGoal) && paramDailyGoal > 0 ? paramDailyGoal : 1)
  );
  const [recurrence, setRecurrence] = useState<HabitRecurrence>(existing?.recurrence ?? paramRecurrence ?? 'daily');
  const [weekDays, setWeekDays] = useState<number[]>(
    existing?.recurrence === 'weekly' ? existing.recurrenceDays
      : !existing && paramRecurrence === 'weekly' ? paramRecurrenceDays
      : []
  );
  const [monthDay, setMonthDay] = useState(
    existing?.recurrence === 'monthly' ? (existing.recurrenceDays[0] ?? 1)
      : !existing && paramRecurrence === 'monthly' ? (paramRecurrenceDays[0] ?? 1)
      : 1
  );
  // "Every N days/weeks" (2026-08-11) — a multiplier on daily/weekly, ignored by the other
  // three recurrences. Seeded from the quick-add's pick the same NaN-guarded way `energyValue`
  // seeds from `params.energy` just below.
  const [recurrenceInterval, setRecurrenceInterval] = useState(
    existing ? existing.recurrenceInterval : (Number.isFinite(paramRecurrenceInterval) && paramRecurrenceInterval > 0 ? paramRecurrenceInterval : 1)
  );
  const [childName, setChildName] = useState(existing?.childName ?? (params.childName ?? ''));
  // One signed stepper (2026-07-26): 0 = no effect, so there is no separate enabled flag in
  // the form any more — save() derives energyEnabled from this value. A habit that isn't in
  // the Energy system seeds to 0 regardless of its stored energyValue: that column defaults
  // to a meaningless 1 while energyEnabled is false, and showing it would silently opt every
  // existing habit in on the next save.
  // `params.energy` is the quick-add's own stepper reading, already in this same 0-means-off
  // signed form — so it is carried across verbatim rather than re-derived. NaN-guarded: a
  // hand-typed or malformed param falls back to 0 rather than poisoning the stepper.
  const [energyValue, setEnergyValue] = useState(() => {
    if (existing) return energyStepperValue(existing.energyEnabled, existing.energyValue);
    const seeded = Number(params.energy);
    return Number.isFinite(seeded) ? seeded : 0;
  });
  const [goalId, setGoalId] = useState<string | null>(existing?.goalId ?? null);

  const [notificationEnabled, setNotificationEnabled] = useState(
    existing?.notificationEnabled ?? params.notificationEnabled === '1'
  );
  // Recipe fields: prefer the persisted recipe (Decision 016 Q3); fall back to the old
  // length-based inference for a habit saved before recipe columns existed.
  const [reminderMode, setReminderMode] = useState<HabitReminderMode>(
    existing?.reminderMode ?? ((existing?.notificationTimes?.length ?? 0) > 1 ? 'count' : 'single')
  );
  const [singleTime, setSingleTime] = useState(
    existing?.notificationTimes?.[0] ?? params.notificationTime ?? '08:00'
  );
  const [reminderCount, setReminderCount] = useState(
    existing?.reminderCount ?? Math.min(12, Math.max(2, existing?.notificationTimes?.length ?? 3))
  );
  const [reminderIntervalMin, setReminderIntervalMin] = useState(existing?.reminderIntervalMin ?? 120);
  const [reminderStart, setReminderStart] = useState(
    existing?.reminderStart ?? existing?.notificationTimes?.[0] ?? '08:00'
  );
  const [reminderEnd, setReminderEnd] = useState(
    existing?.reminderEnd ??
      ((existing?.notificationTimes?.length ?? 0) > 1
        ? existing!.notificationTimes[existing!.notificationTimes.length - 1]
        : '20:00')
  );

  const reminderTimes = computeReminderTimes(
    reminderMode,
    singleTime,
    reminderCount,
    reminderIntervalMin,
    reminderStart,
    reminderEnd
  );

  function toggleWeekDay(d: number) {
    // Never let the set go empty: lib/habitRecurrence.ts reads zero days as "every day",
    // so an empty chip row would silently mean the opposite of what it looks like.
    setWeekDays((prev) => (prev.includes(d) ? (prev.length === 1 ? prev : prev.filter((x) => x !== d)) : [...prev, d]));
  }

  /**
   * Switching to Weekly seeds today's weekday (same as components/TaskCard.tsx does for a
   * repeating task) rather than leaving all seven chips unselected — which reads as "not
   * chosen yet" while actually meaning "every day" (lib/habitRecurrence.ts).
   */
  function changeRecurrence(next: HabitRecurrence) {
    if (next === 'weekly' && weekDays.length === 0) setWeekDays([dayOfWeekMon0(new Date())]);
    setRecurrence(next);
  }

  /** One-line "Every day · 1x per day" summary, so the collapsed disclosure isn't a mystery.
   *  Gains a middle "every N days/weeks" segment once an interval is set (2026-08-11), e.g.
   *  "Mo We Fr · every 2 weeks · 2x" — filtered out (not just empty) when N<=1, same as the
   *  weekly-flexible segment below only appearing for that one recurrence. */
  const scheduleSummary = [
    recurrence === 'daily' ? t.habitRecurrenceDaily
      : recurrence === 'weekly' ? weekDays.slice().sort((a, b) => a - b).map((d) => t.dayLabels[d].slice(0, 2)).join(' ')
      : recurrence === 'monthly' ? `${t.taskMonthlyByDay} ${monthDay}`
      : t.habitRecurrenceWeeklyFlexible,
    (recurrence === 'daily' || recurrence === 'weekly') && recurrenceInterval > 1
      ? (recurrence === 'daily' ? t.habitEveryNDaysLabel(recurrenceInterval) : t.habitEveryNWeeksLabel(recurrenceInterval)).toLowerCase()
      : null,
    recurrence === 'weekly-flexible' ? t.habitWeeklyGoal.toLowerCase() : `${dailyGoal}x`,
  ].filter((part): part is string => !!part).join(' · ');

  // Advanced fields (icon/category only, see below) start collapsed; open by default in edit
  // mode if either already holds a non-default value.
  const [showMore, setShowMore] = useState<boolean>(
    isEdit && !!(existing && (existing.category !== 'other' || (existing.icon !== 'ellipse-outline' && existing.icon !== '⭐')))
  );

  function save() {
    if (!title.trim()) return;
    const notificationTimes = notificationEnabled ? reminderTimes : [];
    const payload = {
      title: title.trim(),
      icon,
      // build/break removed — habits are a single neutral kind now.
      kind: 'neutral' as const,
      category,
      cue: '',
      craving: '',
      response: '',
      reward: '',
      dailyGoal,
      recurrence,
      recurrenceDays: recurrence === 'weekly' ? weekDays : recurrence === 'monthly' ? [monthDay] : [],
      recurrenceInterval,
      notificationEnabled,
      notificationTimes,
      reminderMode: notificationEnabled ? reminderMode : null,
      reminderCount: notificationEnabled && reminderMode === 'count' ? reminderCount : null,
      reminderIntervalMin: notificationEnabled && reminderMode === 'interval' ? reminderIntervalMin : null,
      reminderStart: notificationEnabled && reminderMode !== 'single' ? reminderStart : null,
      reminderEnd: notificationEnabled && reminderMode !== 'single' ? reminderEnd : null,
      childName,
      // Energy is one signed stepper now (2026-07-26) — 0 means "no effect", which is what
      // energyEnabled=false already meant to lib/energy.ts (it sums `enabled && value`).
      ...energyFieldsFromStepper(energyValue),
      goalId,
    };
    if (isEdit && params.id) {
      updateHabit(params.id, payload);
    } else {
      // routineOrder satisfies Omit<Habit,'id'|'createdAt'|'active'>; the store
      // replaces a falsy 0 with Date.now() so new habits append to the end.
      addHabit({ ...payload, routineOrder: 0 });
    }
    router.back();
  }

  // No confirm dialog (2026-08-01, matching useTaskStore's remove()/PlanTaskCard's "Recently
  // deleted" precedent): removeHabit() is a soft-delete now, and app/(tabs)/habits.tsx shows
  // an inline "ghost" row with a restore action for a few seconds after landing back on the
  // list — the undo IS the safety net, so a confirm step here would just be a second one
  // (and its old copy, "This cannot be undone.", would now be false).
  function performDelete() {
    heavy();
    if (params.id) removeHabit(params.id);
    router.back();
  }

  const categoryKeys: HabitCategory[] = ['physical', 'mental', 'health', 'nutrition', 'sleep', 'work', 'wellbeing', 'other'];
  const canSave = title.trim().length > 0;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
    <CenterModalScreen
      title={isEdit ? t.habitFormEdit : t.habitFormTitle}
      screenKey="habits"
      onClose={() => router.back()}
      headerRight={
        // Icon + text, not a bare ✓ (2026-07-26): a lone checkmark in a header doesn't say
        // what it does. The bottom Discard/Save row is the primary affordance; this stays
        // so a long form can be saved without scrolling back down.
        <PressableScale onPress={save} hitSlop={HitSlop.base} accessibilityRole="button" accessibilityLabel={t.save} scaleTo={0.9}>
          <View style={styles.headerSaveBtn}>
            <Ionicons name="checkmark" size={16} color={theme.accent} />
            <Text style={[styles.headerSaveText, { color: theme.accent }]}>{t.save}</Text>
          </View>
        </PressableScale>
      }
    >
      <View style={styles.content}>

        {/* Strength (2026-10-26, lib/habitStrength.ts) — an existing habit only. A word and a
            bar, never the number: it is a level that grows and settles slowly, not a score. */}
        {strength !== null && (
          <Surface style={styles.strengthRow}>
            <View style={styles.strengthHead}>
              <Text style={[styles.label, { color: theme.textMuted }]}>{t.habitStrengthLabel}</Text>
              <Text style={[styles.strengthWord, { color: theme.text }]}>{t.habitStrengthLevels[strengthLevel(strength)]}</Text>
            </View>
            <View style={[styles.strengthTrack, { backgroundColor: theme.surfaceMuted }]}>
              <View style={[styles.strengthFill, { width: `${Math.max(4, Math.round(strength * 100))}%`, backgroundColor: theme.accent }]} />
            </View>
            <Text style={[styles.strengthHint, { color: theme.textMuted }]}>{t.habitStrengthHint}</Text>
          </Surface>
        )}

        {/* Title */}
        <View style={styles.field}>
          <Input
            label={t.habitTitleLabel}
            value={title}
            onChangeText={setTitle}
            placeholder={t.habitTitlePlaceholder}
            returnKeyType="next"
          />
        </View>

        {/* For — person assignment. The roster comes from the People registry now, but
            habits still STORE a name (`childName`): they don't sync between devices, so a
            name is sufficient here and avoids a second id migration. See the People note
            in store/usePeopleStore.ts. */}
        {peopleModeEnabled && people.length > 1 && (
          <>
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: theme.textMuted }]}>{t.habitForLabel}</Text>
              <OptionalTag />
            </View>
            <View style={styles.chipRow}>
              {people.map((person, index) => {
                const value = person.isSelf ? '' : person.name;
                return (
                  <PersonChip
                    key={person.id}
                    label={person.isSelf ? person.name || t.habitForMe : person.name}
                    name={person.name}
                    color={personColor(person.color, index)}
                    selected={childName === value}
                    onPress={() => { tap(); setChildName(value); }}
                  />
                );
              })}
            </View>
          </View>
          </>
        )}


        {/* ── Reminder (moved below the schedule, 2026-07-26): you decide WHEN the habit
               happens before you decide whether to be nudged about it. ── */}
        <Surface style={styles.notifRow}>
          <Text style={[styles.notifLabel, { color: theme.text }]}>{t.habitReminderLabel}</Text>
          {/* Bell toggle (2026-08-06, restyled from a plain Switch; became the shared
              components/ReminderBell.tsx on 2026-08-10). It was a bare glyph that said "on" with
              colour alone; the shared component adds the plate, the border and the resting sink,
              and is the same control the Medicine card draws. Behaviour is unchanged:
              `notificationEnabled` still gates the time/schedule fields below exactly as before
              (on shows them, off shows nothing), and save() still derives the actual reminder
              times from those fields alone — there is no separate "time" concept to keep in
              sync, so a habit with no reminder set never gets notified. */}
          <ReminderBell
            enabled={notificationEnabled}
            onToggle={() => { tap(); setNotificationEnabled((v) => !v); }}
            label={t.habitReminderLabel}
          />
        </Surface>
        {!notificationEnabled && (
          <Text style={[styles.reminderPreview, { color: theme.textMuted }]}>{t.habitReminderOffHint}</Text>
        )}

        {notificationEnabled && (
          <View style={styles.field}>
            {/* Mode: once a day, several evenly-spaced times, or every N minutes/hours */}
            <SegmentedControl
              options={[
                { value: 'single', label: t.habitReminderModeSingle },
                { value: 'count', label: t.habitReminderModeCount },
                { value: 'interval', label: t.habitReminderModeInterval },
              ]}
              value={reminderMode}
              onChange={(v) => setReminderMode(v as HabitReminderMode)}
            />

            {reminderMode === 'single' && (
              <View style={styles.timeFieldWrap}>
                <Input
                  label={t.habitReminderTimeLabel}
                  value={singleTime}
                  onChangeText={setSingleTime}
                  placeholder={t.timeInputPlaceholder}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            )}

            {reminderMode === 'count' && (
              <View style={styles.timeFieldWrap}>
                <Text style={[styles.label, { color: theme.textMuted }]}>{t.habitReminderCountLabel}</Text>
                <Stepper value={reminderCount} onChange={setReminderCount} min={2} max={12} accessibilityLabel={t.habitReminderCountLabel} />
              </View>
            )}

            {reminderMode === 'interval' && (
              <View style={styles.timeFieldWrap}>
                <Text style={[styles.label, { color: theme.textMuted }]}>{t.habitReminderIntervalLabel}</Text>
                <View style={styles.chipRow}>
                  {INTERVAL_OPTIONS.map((min) => {
                    const active = reminderIntervalMin === min;
                    return (
                      <PressableScale
                        key={min}
                        style={[
                          styles.chip,
                          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                          active && { backgroundColor: theme.accent, borderColor: theme.accent },
                        ]}
                        onPress={() => {
                          tap();
                          setReminderIntervalMin(min);
                        }}
                        scaleTo={0.97}
                      >
                        <Text style={[styles.chipText, { color: theme.text }, active && { color: theme.accentInk }]}>
                          {min % 60 === 0 ? t.habitReminderEveryHours(min / 60) : t.habitReminderEveryMinutes(min)}
                        </Text>
                      </PressableScale>
                    );
                  })}
                </View>
              </View>
            )}

            {reminderMode !== 'single' && (
              <View style={styles.timeFieldWrap}>
                <Input
                  label={t.habitReminderStartLabel}
                  value={reminderStart}
                  onChangeText={setReminderStart}
                  placeholder={t.timeInputPlaceholder}
                  keyboardType="numbers-and-punctuation"
                />
                <Input
                  label={t.habitReminderEndLabel}
                  value={reminderEnd}
                  onChangeText={setReminderEnd}
                  placeholder={t.timeInputPlaceholder}
                  keyboardType="numbers-and-punctuation"
                />
                <Text style={[styles.reminderPreview, { color: theme.textMuted }]}>
                  {t.habitReminderTimesPreview(reminderTimes.length)} · {reminderTimes.join(' · ')}
                </Text>
              </View>
            )}
          </View>
        )}


        {/* Energy give / take — one signed stepper (2026-07-26): the old "Affects energy"
            switch + separate value stepper were two controls for one number, and 0 already
            means "no effect" to lib/energy.ts. energyEnabled is derived on save. Not gated on
            a setting any more — 0 by default means it costs nothing until you say otherwise. */}
        {energySystemEnabled && (
          <View style={styles.field}>
            <View style={styles.energyStepperRow}>
              <View style={styles.labelRow}>
                <Text style={[styles.label, { color: theme.textMuted }]}>{t.energyGiveTakeLabel}</Text>
                <OptionalTag />
              </View>
              <Stepper value={energyValue} onChange={setEnergyValue} signed accessibilityLabel={t.energyGiveTakeLabel} />
            </View>
            <Text style={[styles.reminderPreview, { color: theme.textMuted }]}>{t.energyGiveTakeHint}</Text>
          </View>
        )}

        {/* Goal — connect this habit to a Goal (create/select/delete inline).
            Opt-in via settings.featureGoals (Settings → Advanced → Features). */}
        {featureGoals && (
          <>
            <GoalPicker value={goalId} onChange={setGoalId} />
          </>
        )}


        {/* More options disclosure — icon/category only now; both are cosmetic/organizational,
            not load-bearing, so they stay tucked away by default. The schedule (How often/
            Daily goal) inside is covered by the same "Opt" tag: sensible defaults already
            apply, per the header comment above. */}
        <PressableScale
          style={[styles.disclosure, { borderColor: theme.border }]}
          onPress={() => {
            tap();
            setShowMore((v) => !v);
          }}
          scaleTo={0.97}
        >
          <View style={styles.labelRow}>
            <Text style={[styles.disclosureText, { color: theme.textMuted }]}>
              {showMore ? `${t.habits.fewerOptions} ↑` : `${t.habits.moreOptions} ↓`}
            </Text>
            <OptionalTag />
          </View>
        </PressableScale>
        {!showMore && (
          <Text style={[styles.reminderPreview, { color: theme.textMuted }]}>{`${scheduleSummary} — ${t.habitMoreOptionsHint}`}</Text>
        )}

        <Collapsible open={showMore}>
          <>
        {/* ── Schedule — WHEN the habit happens. A habit is recurring by definition, so
               there is deliberately no repeat switch here (unlike a task): the only real
               question is which days. Was labelled "Interval", which said nothing; renamed
               to "How often" in the 2026-07-26 clarity pass and moved above the reminder,
               since the reminder is a nudge ABOUT this schedule, not a separate schedule. ── */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textMuted }]}>{t.habitHowOften}</Text>
          <SegmentedControl
            options={[
              { value: 'daily', label: t.habitRecurrenceDaily },
              { value: 'weekly', label: t.habitRecurrenceWeekly },
              { value: 'monthly', label: t.habitRecurrenceMonthly },
              { value: 'weekly-flexible', label: t.habitRecurrenceWeeklyFlexible },
            ]}
            value={recurrence}
            onChange={(v) => changeRecurrence(v as HabitRecurrence)}
          />
          {recurrence === 'weekly-flexible' && (
            <Text style={[styles.reminderPreview, { color: theme.textMuted }]}>{t.habitRecurrenceWeeklyFlexibleHint}</Text>
          )}
          {recurrence === 'weekly' && (
            <View style={styles.daysRow}>
              {t.dayLabels.map((label, i) => {
                const active = weekDays.includes(i);
                return (
                  <PressableScale
                    key={i}
                    style={[
                      styles.dayChip,
                      { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                      active && { backgroundColor: theme.accent, borderColor: theme.accent },
                    ]}
                    onPress={() => {
                      tap();
                      toggleWeekDay(i);
                    }}
                    scaleTo={0.97}
                  >
                    <Text style={[styles.dayText, { color: theme.text }, active && { color: theme.accentInk }]}>
                      {label.slice(0, 2)}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          )}
          {recurrence === 'monthly' && (
            <View style={[styles.energyStepperRow, { marginTop: Spacing.sm }]}>
              <Text style={[styles.label, { color: theme.textMuted }]}>{t.taskMonthlyByDay}</Text>
              <Stepper value={monthDay} onChange={setMonthDay} min={1} max={28} accessibilityLabel={t.taskMonthlyByDay} />
            </View>
          )}
          {/* "Every N days/weeks" (2026-08-11) — a multiplier on daily/weekly, not a fifth
              recurrence; monthly/one-time/weekly-flexible ignore it (lib/habitRecurrence.ts).
              Same control the quick-add's own repeat cell uses (components/
              HabitRecurrenceCells.tsx) — the two must never be able to disagree. */}
          {(recurrence === 'daily' || recurrence === 'weekly') && (
            <View style={[styles.energyStepperRow, { marginTop: Spacing.sm }]}>
              <Text style={[styles.label, { color: theme.textMuted }]}>
                {recurrence === 'daily' ? t.habitEveryNDaysLabel(recurrenceInterval) : t.habitEveryNWeeksLabel(recurrenceInterval)}
              </Text>
              <Stepper
                value={recurrenceInterval}
                onChange={setRecurrenceInterval}
                min={1}
                max={12}
                accessibilityLabel={t.habitHowOften}
              />
            </View>
          )}
        </View>


        {/* Daily/weekly goal stepper — shown by default alongside Recurrence, same reasoning.
            Reuses the same `dailyGoal` field as a per-week target when recurrence is
            'weekly-flexible' (lib/habitRecurrence.ts) — only the label changes. */}
        <View style={[styles.field, styles.energyStepperRow]}>
          <Text style={[styles.label, { color: theme.textMuted }]}>
            {recurrence === 'weekly-flexible' ? t.habitWeeklyGoal : t.habitDailyGoal}
          </Text>
          <Stepper value={dailyGoal} onChange={setDailyGoal} min={1} max={20} accessibilityLabel={t.habitDailyGoal} />
        </View>


            {/* Icon picker */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textMuted }]}>{t.habitIconLabel}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.iconRow}>
                  {HABIT_ICON_NAMES.map((iconName) => {
                    const active = icon === iconName;
                    return (
                      <PressableScale
                        key={iconName}
                        style={[
                          styles.iconBtn,
                          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                          active && { backgroundColor: theme.accent, borderColor: theme.accent },
                        ]}
                        onPress={() => {
                          tap();
                          setIcon(iconName);
                        }}
                        scaleTo={0.9}
                      >
                        <HabitIcon icon={iconName} size={22} color={active ? theme.accentInk : theme.text} />
                      </PressableScale>
                    );
                  })}
                </View>
              </ScrollView>
            </View>


            {/* Category */}
            <View style={styles.field}>
              <Text style={[styles.label, { color: theme.textMuted }]}>{t.category}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {categoryKeys.map((cat) => {
                    const active = category === cat;
                    return (
                      <PressableScale
                        key={cat}
                        style={[
                          styles.chip,
                          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                          active && { backgroundColor: theme.accent, borderColor: theme.accent },
                        ]}
                        onPress={() => {
                          tap();
                          setCategory(cat);
                        }}
                        scaleTo={0.97}
                      >
                        <Text style={[styles.chipText, { color: theme.text }, active && { color: theme.accentInk }]}>
                          {t.habitCategories[cat]}
                        </Text>
                      </PressableScale>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          </>
        </Collapsible>

        {/* ── Bottom actions: Delete (left) · Discard / Save (right) — same icon+label row
               as components/TaskCard.tsx's editor, so making a habit and making a task end
               the same way (2026-07-26 consistency pass). Discard = leave without saving,
               which is what backing out of this screen has always done. ── */}
        <View style={styles.bottomActionsRow}>
          {isEdit ? (
            <PressableScale style={styles.smallActionBtn} onPress={performDelete} scaleTo={0.93} accessibilityRole="button" accessibilityLabel={t.habitDeleteLabel}>
              <Ionicons name="trash-outline" size={14} color={theme.bad} />
              <Text style={[styles.smallActionText, { color: theme.bad }]}>{t.habitDeleteLabel}</Text>
            </PressableScale>
          ) : (
            <View />
          )}
          <View style={styles.bottomActionsRight}>
            <PressableScale
              style={[styles.smallActionBtn, { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1.5 }]}
              onPress={() => { tap(); router.back(); }}
              accessibilityRole="button"
              accessibilityLabel={t.taskDiscard}
              scaleTo={0.97}
            >
              <Ionicons name="close" size={14} color={theme.bad} />
              <Text style={[styles.smallActionText, { color: theme.bad }]}>{t.taskDiscard}</Text>
            </PressableScale>
            <PressableScale
              style={[styles.smallActionBtn, { backgroundColor: canSave ? theme.accent : theme.surfaceMuted, borderColor: canSave ? theme.accent : theme.border, borderWidth: 1.5, opacity: canSave ? 1 : 0.7 }]}
              onPress={save}
              disabled={!canSave}
              accessibilityRole="button"
              accessibilityLabel={t.taskSave}
              scaleTo={0.97}
            >
              <Ionicons name="checkmark" size={14} color={canSave ? theme.accentInk : theme.textMuted} />
              <Text style={[styles.smallActionText, { color: canSave ? theme.accentInk : theme.textMuted }]}>{t.taskSave}</Text>
            </PressableScale>
          </View>
        </View>
      </View>
    </CenterModalScreen>
    </KeyboardAvoidingView>
  );
}

const baseStyles = StyleSheet.create({
  flex: { flex: 1 },
  // No paddingTop (2026-08-19): the first card meets the header's glass flush, the way
  // components/ScreenScaffold.tsx now clips every screen. The BOTTOM keeps its margin —
  // this screen reserves no nav, so that edge is the safe area, not chrome.
  // **No screen-edge padding since 2026-08-20.** This screen is a centre pop-up now
  // (components/CenterModalScreen.tsx), and that pane already pads its body by Spacing.md — the
  // padding here would be a second inset stacked inside it, which is the "three stacked
  // horizontal paddings" shape the wrap audit keeps finding. Only the gap between this screen's
  // own blocks belongs to the screen.
  content: { gap: Spacing.lg },
  field: { gap: Spacing.xs, paddingVertical: Spacing.sm },
  daysRow: { flexDirection: 'row', gap: Spacing.xs, marginTop: Spacing.sm },
  dayChip: { flex: 1, aspectRatio: AspectRatio.square, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  dayText: { fontSize: FontSize.xs, fontFamily: Fonts.semibold },
  label: { fontSize: FontSize.sm, fontFamily: Fonts.semibold },
  strengthRow: { padding: Spacing.md, borderRadius: Radius.md, gap: Spacing.sm },
  strengthHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  strengthWord: { fontSize: FontSize.md, fontFamily: Fonts.bold },
  strengthTrack: { height: 6, borderRadius: Radius.sm, overflow: 'hidden' },
  strengthFill: { height: '100%' },
  strengthHint: { fontSize: FontSize.xs, fontFamily: Fonts.regular },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  chip: { paddingHorizontal: Spacing.sm, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1.5 },
  chipText: { fontSize: FontSize.xs, fontFamily: Fonts.semibold },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    // Vertical padding halved (2026-08-10): the bell is a real 48px IconButton now rather than a
    // 22px glyph, so it brings its own height and Spacing.md on both sides made an 84px row.
    paddingVertical: Spacing.sm,
  },
  // flex + minWidth:0 so the LABEL yields when the row is tight — the bell is a fixed-size
  // control with no width to give (AGENTS.md's wrap-audit rule).
  notifLabel: { flex: 1, minWidth: 0, fontSize: FontSize.md, fontFamily: Fonts.semibold },
  energyStepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timeFieldWrap: { gap: Spacing.sm, marginTop: Spacing.sm },
  reminderPreview: { fontSize: FontSize.xs, marginTop: Spacing.xs, fontFamily: Fonts.regular },
  disclosure: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  disclosureText: { fontSize: FontSize.sm, fontFamily: Fonts.semibold },
  iconRow: { flexDirection: 'row', gap: Spacing.xs, paddingVertical: Spacing.xs },
  iconBtn: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  deleteBtn: { marginTop: Spacing.md },
  // Header "✓ Save" + the bottom Delete/Discard/Save row — deliberately the same shapes as
  // components/TaskCard.tsx's editor so both creation surfaces end identically.
  headerSaveBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  headerSaveText: { fontSize: FontSize.sm, fontFamily: Fonts.bold },
  // **Wraps, and the right-hand cluster stays right-aligned when it does (2026-08-23).**
  // `npm run wraps --lang=no --width=360` reported the Discard/Save pair 7px past the pop-up
  // pane's own overflow mask — a CLIPPED control, i.e. the Save button physically sliced.
  // `space-between` does not shrink anything: Slett (84) + Forkast·Lagre (205) needs 289 in the
  // 267 a 92%-wide centre-modal pane leaves at 360px, so the surplus simply hangs off the end.
  // Three labelled buttons that genuinely do not fit is the wrap audit's own "cannot be fixed
  // by shortening copy" case, and components/TaskCard.tsx fixed the identical row this way on
  // 2026-08-01; this is that fix reaching the two editors that were never revisited.
  // `marginLeft: 'auto'` is what keeps Forkast·Lagre against the right edge once the row wraps
  // and `space-between` has only one child per line to work with.
  bottomActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    rowGap: Spacing.xs,
    marginTop: Spacing.md,
  },
  bottomActionsRight: { flexDirection: 'row', gap: Spacing.xs, marginLeft: 'auto' },
  smallActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 32,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.full,
  },
  smallActionText: { fontSize: FontSize.xs, fontFamily: Fonts.bold },
});
