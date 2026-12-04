import { eq, inArray } from 'drizzle-orm';
import { recordMerit, refreshStatCache } from '@/db/merit';
import { type ContractRow, contractDraws, contracts } from '@/db/schema';
import type { Db } from '@/db/types';
import { contractDate, drawContracts } from '@/lib/contracts';
import type { StatTotals } from '@/lib/stats';

export type ContractAction = 'start' | 'stop' | 'complete';

const MERIT_PER_CONTRACT = 10;

export function getDailyContracts(
  db: Db,
  profileId: number,
  stats: StatTotals,
  now: number = Date.now(),
): ContractRow[] {
  const date = contractDate(new Date(now));
  const seed = `${date}:${profileId}`;

  return db.transaction((tx) => {
    const draw = tx.select().from(contractDraws).where(eq(contractDraws.id, seed)).get();
    if (draw) {
      const rows = tx.select().from(contracts).where(inArray(contracts.id, draw.contractIds)).all();
      const order = new Map(draw.contractIds.map((id, index) => [id, index]));
      return rows.sort((a, b) => Number(order.get(a.id)) - Number(order.get(b.id)));
    }

    const rows = drawContracts(seed, stats).map((template) => ({
      ...template,
      id: `${seed}:${template.id}`,
      date,
      merit: MERIT_PER_CONTRACT,
    }));
    tx.insert(contractDraws)
      .values({ id: seed, profileId, date, contractIds: rows.map(({ id }) => id) })
      .run();
    return tx.insert(contracts).values(rows).returning().all();
  });
}

export function updateContract(
  db: Db,
  id: string,
  action: ContractAction,
  now: number = Date.now(),
): void {
  db.transaction((tx) => {
    const row = tx.select().from(contracts).where(eq(contracts.id, id)).get();
    if (!row || row.completedAt !== null || row.date !== contractDate(new Date(now))) return;

    if (action === 'start') {
      if (row.type === 'movement' && row.startedAt === null) {
        tx.update(contracts).set({ startedAt: now }).where(eq(contracts.id, id)).run();
      }
      return;
    }

    if (action === 'stop' && row.startedAt === null) return;
    const elapsedMs = Math.min(
      row.targetSeconds * 1000,
      row.elapsedMs + (row.startedAt === null ? 0 : Math.max(0, now - row.startedAt)),
    );
    const done = action === 'complete' || elapsedMs >= row.targetSeconds * 1000;

    tx.update(contracts)
      .set({ elapsedMs, startedAt: null, completedAt: done ? now : null })
      .where(eq(contracts.id, id))
      .run();
    if (done) {
      recordMerit(
        tx,
        'contract',
        row.merit,
        id,
        { type: row.type, targetSeconds: row.targetSeconds },
        now,
      );
      refreshStatCache(tx, now);
    }
  });
}
