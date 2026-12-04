import initSqlJs from 'sql.js';
import { migrate } from '@/db/migrations';
import { exercises, profile, programs, sessions, sets } from '@/db/schema';
import { createTestDb } from '@/db/testDb';

describe('schema', () => {
  it('creates every table', async () => {
    const db = await createTestDb();
    expect(db.select().from(profile).all()).toEqual([]);
    expect(db.select().from(exercises).all()).toEqual([]);
    expect(db.select().from(programs).all()).toEqual([]);
    expect(db.select().from(sessions).all()).toEqual([]);
    expect(db.select().from(sets).all()).toEqual([]);
  });

  it('runs migrations twice without error', async () => {
    const SQL = await initSqlJs({ locateFile: (file) => require.resolve(`sql.js/dist/${file}`) });
    const sqlite = new SQL.Database();
    const runner = { execSync: (sql: string) => sqlite.exec(sql) };
    migrate(runner);
    expect(() => migrate(runner)).not.toThrow();
  });
});
