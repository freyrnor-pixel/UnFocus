/**
 * liveSync.ts — the row-stamping half of the old LAN live-sync (Decision 038b).
 *
 * The transport, pairing and delta merge were removed 2026-12-02 (UnFocus is a single-user,
 * single-phone app). What stays is what local data still relies on: the five tracked tables
 * carry `updated_at` / `origin_device_id` / `deleted_at`, deletes are tombstones, and an edit
 * is stamped strictly after the version it replaces.
 *
 * Connections:
 *   Imports → lib/db
 *   Used by → lib/syncRow.ts (touchRow), store/useTaskStore, store/useShoppingStore,
 *             store/useTagStore, store/usePeopleStore (softDelete)
 *   Data    → tasks, shopping_items, people, tags, task_steps (meta columns only)
 */
import db from '@/lib/db';

/** The tables whose rows carry the stamp + tombstone columns. */
export type SyncTable = 'tasks' | 'shopping_items' | 'people' | 'tags' | 'task_steps';

/**
 * Stamp a local edit (`updated_at` + `origin_device_id`).
 * Call this whenever the app mutates a tracked row locally.
 */
export function touchRow(table: SyncTable, id: string, selfDeviceId: string, now = new Date().toISOString()): void {
  db.runSync(`UPDATE ${table} SET updated_at = ?, origin_device_id = ? WHERE id = ?`, [
    monotonicStamp(table, id, now),
    selfDeviceId,
    id,
  ]);
}

/**
 * `now`, or 1 ms past the row's current `updated_at` when that is already later.
 *
 * LWW compares wall clocks, so a phone whose clock runs behind its peer's used to LOSE its
 * own edit to the very version it was editing: the peer's row said 10:05, this phone said
 * 10:02 "now", and the next merge threw the newer edit away. Stamping strictly after the
 * version being replaced (the core of a hybrid logical clock) makes a local edit always beat
 * what it edited, whatever the clocks say. Concurrent edits on both phones still resolve by
 * timestamp, which is all LWW promises.
 */
export function monotonicStamp(table: SyncTable, id: string, now: string): string {
  const row = db.getFirstSync(`SELECT updated_at AS u FROM ${table} WHERE id = ?`, [id]) as { u?: string } | null;
  const current = row?.u ?? '';
  if (!current || current < now) return now;
  const ms = Date.parse(current);
  return Number.isFinite(ms) ? new Date(ms + 1).toISOString() : now;
}

/** Soft-delete a local row (tombstone): every load filters `deleted_at IS NULL`. */
export function softDelete(table: SyncTable, id: string, selfDeviceId: string, now = new Date().toISOString()): void {
  const stamp = monotonicStamp(table, id, now);
  db.runSync(
    `UPDATE ${table} SET deleted_at = ?, updated_at = ?, origin_device_id = ? WHERE id = ?`,
    [stamp, stamp, selfDeviceId, id],
  );
}
