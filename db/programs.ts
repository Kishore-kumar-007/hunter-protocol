import { desc, eq } from 'drizzle-orm';
import { type ProgramRow, programs } from '@/db/schema';
import type { Db } from '@/db/types';

export function getActiveProgram(db: Db): ProgramRow | null {
  return (
    db
      .select()
      .from(programs)
      .where(eq(programs.active, true))
      .orderBy(desc(programs.startedAt))
      .limit(1)
      .get() ?? null
  );
}
