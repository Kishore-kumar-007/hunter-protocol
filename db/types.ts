import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';
import type * as schema from '@/db/schema';

export type Db = BaseSQLiteDatabase<'sync', unknown, typeof schema>;
