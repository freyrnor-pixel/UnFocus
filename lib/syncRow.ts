/**
 * syncRow.ts — stamp a local edit on a row of a tracked table.
 *
 * The tracked tables (lib/liveSync.ts's `SyncTable`) carry `updated_at` + `updated_by` so that
 * last-writer-wins stays well-defined. The LAN transport that once pushed each stamp to a paired
 * phone was removed 2026-12-02 (single-user app); the stamp itself is kept, because the columns,
 * the tombstones (`softDelete`) and the backup format all still rely on it.
 *
 * Connections:
 *   Imports → lib/liveSync (touchRow), store/useSettingsStore (deviceId)
 *   Used by → store/useTaskStore, store/useShoppingStore, store/useTagStore, store/usePeopleStore
 *   Data    → writes updated_at/updated_by on the named rows
 */
import { SyncTable, touchRow } from '@/lib/liveSync';
import { useSettingsStore } from '@/store/useSettingsStore';

/** Stamp one local edit. */
export function syncRow(table: SyncTable, id: string): void {
  touchRow(table, id, useSettingsStore.getState().deviceId);
}

/** Stamp several local edits on one table. */
export function syncRows(table: SyncTable, ids: string[]): void {
  const deviceId = useSettingsStore.getState().deviceId;
  for (const id of ids) touchRow(table, id, deviceId);
}
