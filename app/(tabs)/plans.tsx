/**
 * plans.tsx — the To-do tab ("Gjøremål"), one of the 5 pager tabs.
 *
 * A thin ScreenScaffold shell around components/TodoSurface.tsx, which holds all of the content
 * (Today, Planner, Whenever). Same shape as the other tabs around their surfaces.
 *
 * Connections:
 *   Imports → components/ScreenScaffold, components/TodoSurface, components/ConfirmationBanner,
 *             lib/cardLayout.ts, lib/i18n, lib/useAppTheme, store/useTaskStore
 *   Used by → Expo Router route "/plans" — one of 5 co-mounted pager tabs under
 *             app/(tabs)/_layout.tsx; reached from "I dag" via components/PlanTaskCard.tsx's
 *             header link (which now switches the pager tab rather than pushing)
 *   Data    → none directly — all of it lives in TodoSurface
 *
 * Edit notes:
 *   - **The day-reset ConfirmationBanner lives HERE, not in TodoSurface.** A banner must be a
 *     SIBLING of ScreenScaffold, never a child (lib/__tests__/toastPlacement.test.ts asserts
 *     this for every caller) — nested inside TodoSurface it would land inside ScreenScaffold's
 *     clipped scroll viewport. TodoSurface's "Put the day away" button calls `onDayReset(ids,
 *     message)`; this screen holds the ids/message and does the actual undo
 *     (`setTasksDated(ids, true)`), the same controlled-toast split app/food.tsx and
 *     app/catalogue.tsx already use for FoodTab/CatalogueTab's `onNotify`.
 */
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import ScreenScaffold from '@/components/ScreenScaffold';
import TodoSurface from '@/components/TodoSurface';
import ConfirmationBanner from '@/components/ConfirmationBanner';
import ManageCardsSheet from '@/components/ManageCardsSheet';
import TourTarget from '@/components/TourTarget';
import { useT } from '@/lib/i18n';
import { useTaskStore } from '@/store/useTaskStore';
import { Spacing } from '@/constants/theme';

export default function TasksScreen() {
  const t = useT();
  const setTasksDated = useTaskStore((s) => s.setTasksDated);
  const [manageCardsOpen, setManageCardsOpen] = useState(false);

  const [dayResetUndoIds, setDayResetUndoIds] = useState<string[] | null>(null);
  const [dayResetMessage, setDayResetMessage] = useState<string | null>(null);

  function handleDayReset(ids: string[], message: string) {
    setDayResetUndoIds(ids);
    setDayResetMessage(message);
  }
  function handleDayResetUndo() {
    if (!dayResetUndoIds) return;
    setTasksDated(dayResetUndoIds, true);
    setDayResetUndoIds(null);
    setDayResetMessage(null);
  }

  return (
    <>
      <ScreenScaffold
        title={t.tasksTitle}
        tier="site"
        screenKey="plans"
        bottomNav={false}
        pagerFloatingNav
        ownBackground={false}
        onManageCardsPress={() => setManageCardsOpen(true)}
      >
        <View style={styles.content}>
          <TourTarget id="tour.plans.today">
            <TodoSurface onDayReset={handleDayReset} />
          </TourTarget>
        </View>
        <ManageCardsSheet visible={manageCardsOpen} screen="todo" onClose={() => setManageCardsOpen(false)} />
      </ScreenScaffold>
      <ConfirmationBanner
        message={dayResetMessage}
        onDismiss={() => setDayResetMessage(null)}
        duration={5000}
        actionLabel={t.dayResetUndo}
        onAction={handleDayResetUndo}
      />
    </>
  );
}

const styles = StyleSheet.create({
  // Tab-tier content pads horizontally only (2026-08-19 seam pass) — the first card meets the
  // header's glass flush; TodoSurface itself adds no horizontal padding of its own (see its
  // header note) because it's mounted a second way, inside CardExpandHost, which supplies its
  // own inset.
  content: { paddingHorizontal: Spacing.md },
});
