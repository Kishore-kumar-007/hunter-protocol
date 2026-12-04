import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import { migrate } from '@/db/migrations';
import * as schema from '@/db/schema';

const sqlite = openDatabaseSync('hunter.db');

migrate({ execSync: (sql) => sqlite.execSync(sql) });

export const db = drizzle(sqlite, { schema });
