/**
 * liveSyncTaskColumns.test.ts — a local edit is always stamped after the version it replaces.
 *
 * (The delta/whitelist tests left with the LAN transport, 2026-12-02.)
 */
import { monotonicStamp, softDelete, touchRow } from '@/lib/liveSync';

const mockGetFirstSync = jest.fn();
const mockRunSync = jest.fn();
jest.mock('@/lib/db', () => ({
  __esModule: true,
  default: { getFirstSync: (...a: unknown[]) => mockGetFirstSync(...a), runSync: (...a: unknown[]) => mockRunSync(...a) },
}));

describe('monotonicStamp — a local edit always beats the version it edits', () => {
  const NOW = '2026-09-29T10:00:00.000Z';
  test('plain now when the row is older', () => {
    mockGetFirstSync.mockReturnValue({ u: '2026-09-29T09:00:00.000Z' });
    expect(monotonicStamp('tasks', 't1', NOW)).toBe(NOW);
  });
  test('1 ms past a row stamped AHEAD of this clock', () => {
    mockGetFirstSync.mockReturnValue({ u: '2026-09-29T10:05:00.000Z' });
    expect(monotonicStamp('tasks', 't1', NOW)).toBe('2026-09-29T10:05:00.001Z');
  });
  test('touchRow writes that stamp', () => {
    mockRunSync.mockClear();
    mockGetFirstSync.mockReturnValue({ u: '2026-09-29T10:05:00.000Z' });
    touchRow('tasks', 't1', 'me', NOW);
    expect(mockRunSync.mock.calls[0][1][0]).toBe('2026-09-29T10:05:00.001Z');
  });
  test('softDelete writes a tombstone with the same stamp', () => {
    mockRunSync.mockClear();
    mockGetFirstSync.mockReturnValue(null);
    softDelete('shopping_items', 's1', 'me', NOW);
    expect(mockRunSync.mock.calls[0][0]).toMatch(/SET deleted_at = \?, updated_at = \?/);
    expect(mockRunSync.mock.calls[0][1]).toEqual([NOW, NOW, 'me', 's1']);
  });
});
