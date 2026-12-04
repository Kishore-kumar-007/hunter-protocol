import { and, eq, sql } from 'drizzle-orm';
import { meritEvents, sessions, sets, statCache } from '@/db/schema';
import type { Db } from '@/db/types';
import { newId } from '@/lib/ids';
import { deriveStats, type StatTotals } from '@/lib/stats';

export function recordMerit(
  db: Db,
  source: string,
  amount: number,
  refId: string | null,
  metadata: Record<string, unknown> | null = null,
  now: number = Date.now(),
): void {
  if (refId !== null) {
    const existing = db
      .select({ id: meritEvents.id })
      .from(meritEvents)
      .where(and(eq(meritEvents.source, source), eq(meritEvents.refId, refId)))
      .get();
    if (existing) return;
  }

  db.insert(meritEvents)
    .values({
      id: newId(),
      source,
      amount,
      createdAt: now,
      refId,
      metadata,
    })
    .run();
}

export function totalMerit(db: Db): number {
  const row = db
    .select({ total: sql<number>`coalesce(sum(${meritEvents.amount}), 0)` })
    .from(meritEvents)
    .get();
  return row?.total ?? 0;
}

export function refreshStatCache(db: Db, now: number = Date.now()): StatTotals {
  const completed = db
    .select({ id: sessions.id })
    .from(sessions)
    .where(eq(sessions.status, 'completed'))
    .all();
  const completedIds = new Set(completed.map((session) => session.id));
  const logged = db
    .select()
    .from(sets)
    .all()
    .filter((set) => completedIds.has(set.sessionId));

  const totals = deriveStats(
    logged.map((set) => ({ reps: set.reps, loadKg: set.loadKg, isWarmup: set.isWarmup })),
    completed.length,
  );

  const contractRewards = db
    .select({ metadata: meritEvents.metadata })
    .from(meritEvents)
    .where(eq(meritEvents.source, 'contract'))
    .all();
  let movementSeconds = 0;
  let mobilitySeconds = 0;
  for (const { metadata } of contractRewards) {
    const seconds = metadata?.targetSeconds;
    if (typeof seconds !== 'number') continue;
    if (metadata?.type === 'movement') movementSeconds += seconds;
    if (metadata?.type === 'mobility') mobilitySeconds += seconds;
  }
  totals.endurance += Math.round(movementSeconds / 120);
  totals.mobility += Math.round(mobilitySeconds / 60);
  totals.discipline += contractRewards.length;

  db.insert(statCache)
    .values({ id: 1, ...totals, updatedAt: now })
    .onConflictDoUpdate({
      target: statCache.id,
      set: { ...totals, updatedAt: now },
    })
    .run();

  return totals;
}
