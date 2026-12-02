/**
 * health.tsx — the Health tab ("Helse"), one of the 5 pager tabs.
 *
 * A thin ScreenScaffold shell around components/HealthSurface.tsx (symptom log, open episodes)
 * and the medicine trays (components/MedicineSurface.tsx, gated on `settings.featureMedicine`
 * at HealthSurface's render site). The surface supplies no horizontal inset of its own, so this
 * screen's `content` wrapper does.
 *
 * Connections:
 *   Imports → components/ScreenScaffold, components/HealthSurface, components/TourTarget (the tour's Health stop), lib/i18n, constants/theme
 *   Used by → Expo Router route "/health" — one of 5 co-mounted pager tabs under
 *             app/(tabs)/_layout.tsx
 *   Data    → none directly — HealthSurface drives store/useHealthStore and useMedicineStore
 */
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import ScreenScaffold from '@/components/ScreenScaffold';
import TourTarget from '@/components/TourTarget';
import HealthSurface from '@/components/HealthSurface';
import ManageCardsSheet from '@/components/ManageCardsSheet';
import { useT } from '@/lib/i18n';
import { Spacing } from '@/constants/theme';

export default function HealthScreen() {
  const t = useT();
  const [manageCardsOpen, setManageCardsOpen] = useState(false);

  return (
    <ScreenScaffold
      title={t.healthTitle}
      tier="site"
      screenKey="health"
      bottomNav={false}
      pagerFloatingNav
      ownBackground={false}
      onManageCardsPress={() => setManageCardsOpen(true)}
    >
      {/* The tour's stop on this tab (2026-10-11). Wraps the named View, never a fragment —
          see lib/__tests__/tourSteps.test.ts. The spotlight clamps the hole to what is visible
          and trims it to leave the coach card room, so a long surface is fine here. */}
      <TourTarget id="tour.health.tab">
        <View style={styles.content}>
          <HealthSurface />
        </View>
      </TourTarget>
      <ManageCardsSheet visible={manageCardsOpen} screen="health" onClose={() => setManageCardsOpen(false)} />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  // Tab-tier content pads horizontally only (2026-08-19 seam pass): the first card meets the
  // header's glass flush, and the bottom edge is the nav bar's, which the scaffold reserves.
  content: { paddingHorizontal: Spacing.md },
});
