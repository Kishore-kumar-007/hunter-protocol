import { eq } from 'drizzle-orm';
import { type ProfileRow, profile } from '@/db/schema';
import type { Db } from '@/db/types';
import type { ProfileInput } from '@/lib/types';

const PROFILE_ID = 1;

export function saveProfile(db: Db, input: ProfileInput, now: number = Date.now()): void {
  const values = { id: PROFILE_ID, ...input, createdAt: now };
  db.insert(profile)
    .values(values)
    .onConflictDoUpdate({
      target: profile.id,
      set: {
        goal: values.goal,
        experience: values.experience,
        equipment: values.equipment,
        daysPerWeek: values.daysPerWeek,
        preferredDays: values.preferredDays,
        sessionMinutes: values.sessionMinutes,
        limitations: values.limitations,
        units: values.units,
        createdAt: values.createdAt,
      },
    })
    .run();
}

export function getProfile(db: Db): ProfileRow | null {
  return db.select().from(profile).where(eq(profile.id, PROFILE_ID)).get() ?? null;
}
