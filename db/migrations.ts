export interface SqliteExec {
  execSync(sql: string): void;
}

export interface Migration {
  version: number;
  statements: string[];
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    statements: [
      `CREATE TABLE IF NOT EXISTS profile (
        id INTEGER PRIMARY KEY DEFAULT 1,
        goal TEXT NOT NULL,
        experience TEXT NOT NULL,
        equipment TEXT NOT NULL,
        daysPerWeek INTEGER NOT NULL,
        preferredDays TEXT NOT NULL,
        sessionMinutes INTEGER NOT NULL,
        limitations TEXT NOT NULL,
        units TEXT NOT NULL,
        createdAt INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS exercises (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        pattern TEXT NOT NULL,
        primaryMuscles TEXT NOT NULL,
        equipment TEXT NOT NULL,
        cues TEXT NOT NULL,
        substitutions TEXT NOT NULL,
        isUnilateral INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS programs (
        id TEXT PRIMARY KEY,
        templateId TEXT NOT NULL,
        name TEXT NOT NULL,
        weeks INTEGER NOT NULL,
        daysPerWeek INTEGER NOT NULL,
        active INTEGER NOT NULL,
        equipment TEXT NOT NULL,
        limitations TEXT NOT NULL,
        startedAt INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS program_days (
        id TEXT PRIMARY KEY,
        programId TEXT NOT NULL REFERENCES programs(id),
        week INTEGER NOT NULL,
        dayIndex INTEGER NOT NULL,
        focus TEXT NOT NULL,
        completedAt INTEGER
      )`,
      `CREATE TABLE IF NOT EXISTS program_exercises (
        id TEXT PRIMARY KEY,
        programDayId TEXT NOT NULL REFERENCES program_days(id),
        exerciseId TEXT NOT NULL REFERENCES exercises(id),
        orderIndex INTEGER NOT NULL,
        sets INTEGER NOT NULL,
        repMin INTEGER NOT NULL,
        repMax INTEGER NOT NULL,
        targetRpe REAL,
        restSeconds INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        programDayId TEXT REFERENCES program_days(id),
        startedAt INTEGER NOT NULL,
        completedAt INTEGER,
        status TEXT NOT NULL,
        notes TEXT,
        sessionRpe REAL,
        energy INTEGER
      )`,
      `CREATE TABLE IF NOT EXISTS sets (
        id TEXT PRIMARY KEY,
        sessionId TEXT NOT NULL REFERENCES sessions(id),
        exerciseId TEXT NOT NULL REFERENCES exercises(id),
        setIndex INTEGER NOT NULL,
        reps INTEGER NOT NULL,
        loadKg REAL NOT NULL,
        unit TEXT NOT NULL,
        rpe REAL,
        isWarmup INTEGER NOT NULL,
        completedAt INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS merit_events (
        id TEXT PRIMARY KEY,
        source TEXT NOT NULL,
        amount INTEGER NOT NULL,
        createdAt INTEGER NOT NULL,
        refId TEXT,
        metadata TEXT
      )`,
      `CREATE TABLE IF NOT EXISTS stat_cache (
        id INTEGER PRIMARY KEY DEFAULT 1,
        strength INTEGER NOT NULL,
        endurance INTEGER NOT NULL,
        mobility INTEGER NOT NULL,
        discipline INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS program_days_program_week_index
        ON program_days(programId, week, dayIndex)`,
      `CREATE INDEX IF NOT EXISTS program_exercises_day_order_index
        ON program_exercises(programDayId, orderIndex)`,
      `CREATE UNIQUE INDEX IF NOT EXISTS sets_session_exercise_index
        ON sets(sessionId, exerciseId, setIndex)`,
      `CREATE UNIQUE INDEX IF NOT EXISTS merit_events_source_ref_index
        ON merit_events(source, refId) WHERE refId IS NOT NULL`,
    ],
  },
  {
    version: 2,
    statements: [
      `CREATE TABLE IF NOT EXISTS contract_draws (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        profileId INTEGER NOT NULL REFERENCES profile(id),
        contractIds TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS contracts (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        target TEXT NOT NULL,
        targetSeconds INTEGER NOT NULL,
        elapsedMs INTEGER NOT NULL DEFAULT 0,
        startedAt INTEGER,
        completedAt INTEGER,
        merit INTEGER NOT NULL
      )`,
    ],
  },
];

export function migrate(sqlite: SqliteExec): void {
  sqlite.execSync('CREATE TABLE IF NOT EXISTS schema_version (version INTEGER PRIMARY KEY)');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) {
      sqlite.execSync(statement);
    }
    sqlite.execSync(`INSERT OR IGNORE INTO schema_version (version) VALUES (${migration.version})`);
  }
}
