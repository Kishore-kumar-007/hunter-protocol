import { drizzle } from 'drizzle-orm/sql-js';
import initSqlJs from 'sql.js';
import { migrate } from '@/db/migrations';
import * as schema from '@/db/schema';

export async function createTestDb() {
  const SQL = await initSqlJs({
    locateFile: (file) => require.resolve(`sql.js/dist/${file}`),
  });
  const sqlite = new SQL.Database();
  migrate({ execSync: (sql) => sqlite.exec(sql) });
  return drizzle(sqlite, { schema });
}
