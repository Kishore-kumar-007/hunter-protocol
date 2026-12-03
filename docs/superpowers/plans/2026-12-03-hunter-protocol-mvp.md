# Hunter Protocol — MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first shippable slice of Hunter Protocol: a local-first Android fitness RPG where a user onboards, receives a generated program, completes a logged session, and earns Merit and a Clearance level.

**Architecture:** Expo Router screens compose pure domain logic in `lib/` and Drizzle queries in `db/`. SQLite is the source of truth. State is Zustand for in-flight UI only; game rules never live in screens. No backend and no network calls outside `src/updateCheck.ts`.

**Tech Stack:** Expo 57, React Native 0.86, TypeScript strict, Expo Router, SQLite + Drizzle ORM, Zustand, Jest, Biome.

**Spec:** `docs/superpowers/specs/2026-12-03-hunter-protocol-design.md`

**Scope:** This plan implements M0–M2 (foundation, onboarding, program generation, Hub, session logging, Merit/level). Side Quests, streaks, rank exams, journal depth, export/import, and release packaging are M3–M5 and get separate plans. Where this plan needs an M3 concept (side quest card), it renders a disabled placeholder.

---

## Global Constraints

- Expo 57 / React Native 0.86 / TypeScript `strict: true`.
- Android-first. Do not add iOS-only dependencies.
- No backend, accounts, analytics, ads, or subscriptions.
- The only module allowed to touch the network is `src/updateCheck.ts`. It is a stub in this plan.
- Canonical load is stored in **kilograms** (`load_kg REAL`). Display converts to the profile's unit.
- Every game number is derived from logged work. No purchasable, allocatable, or time-based stats.
- Vocabulary: **Clearance** (level), **Tier** (rank), **Merit** (XP), **Main Quest**, **Side Quest**. Do not use Solo Leveling character names, "Shadow Monarch", "Rulers", or copied UI.
- English only. Strings live in the components for now; do not hardcode dates or units.
- Code licence GPL-3.0-or-later; original art CC BY-SA 4.0.
- Every task ends with `npm run check && npm test` passing, then a commit.
- Use `npm`, not yarn or pnpm.

## Review Focus

These are the failure modes a real user will hit that the happy path does not exercise. Each has a test in the task that owns the code.

1. **App killed mid-session** — reopening must resume the active session with logged sets intact and must not double-count Merit.
2. **Bodyweight-only profile** — the generator must never prescribe a gym-only movement, and substitution must always terminate with an available exercise.
3. **Unit round-trip** — a load entered in lb must store the correct kg and display the same lb back; toggling units must not convert twice.
4. **Invalid set input** — zero/negative/huge reps or load must be rejected, never crash or create negative Merit.
5. **Rest day or missed day** — the Hub must still offer the next session and must not skip it or show guilt.

---

## File Structure

```
app/
  _layout.tsx                  root stack, theme, DB init
  index.tsx                    initial-route redirect
  (tabs)/
    _layout.tsx                Home / Journal / Status / Settings
    index.tsx                  Hub
    journal/index.tsx          completed sessions
    journal/[id].tsx           session detail
    status.tsx                 Clearance, Tier, stats
    settings.tsx               units, about, placeholders
  onboarding/
    _layout.tsx
    index.tsx                  intro
    goal.tsx
    experience.tsx
    equipment.tsx
    schedule.tsx
    limitations.tsx
    first-session.tsx          creates program, enters app
  session/[id].tsx             active session
  recap.tsx                    post-session summary
components/
  ui/Screen.tsx, Panel.tsx, AppText.tsx, Button.tsx
  hub/MainQuestCard.tsx, SideQuestCard.tsx
  session/ExerciseHeader.tsx, SetLogger.tsx, RestTimer.tsx
  recap/LevelUpBanner.tsx
constants/
  theme.ts                     colours, spacing, type scale
  exercises.ts                 seed exercise data
  programs.ts                  five program templates
db/
  schema.ts                    Drizzle tables + inferred types
  migrations.ts                idempotent SQL migrations
  client.ts                    expo-sqlite connection
  testDb.ts                    sql.js in-memory database for tests
  profile.ts, exercises.ts, programs.ts, sessions.ts, merit.ts, hub.ts
lib/
  types.ts                     domain types
  merit.ts, stats.ts, units.ts, validation.ts
  progression.ts, programGenerator.ts, tiers.ts, hub.ts, routing.ts
stores/
  onboardingStore.ts
  sessionStore.ts
scripts/
  check-network.mjs
.maestro/
  onboarding-session.yaml
```

---

### Task 1: Scaffold, tooling, and the no-network gate

**Files:**
- Create: `package.json`, `app.json`, `tsconfig.json`, `biome.json`, `jest.config.js`, `jest.setup.ts`
- Create: `scripts/check-network.mjs`, `src/updateCheck.ts`
- Create: `lib/smoke.test.ts`
- Create: `.github/workflows/ci.yml`, `.gitignore`, `README.md`
- Create: `app/_layout.tsx`, `app/index.tsx`

**Interfaces:**
- Produces: `npm run check` (Biome + `tsc --noEmit` + network gate), `npm test` (Jest), `npm start`, `npm run android`.
- Produces: `checkForUpdate(): Promise<null>` in `src/updateCheck.ts` (stub, no network).

- [ ] **Step 1: Initialise the repo and Expo app**

```bash
cd /home/nammagamingtamil/Projects/hunter-protocol
git init
npx create-expo-app@latest . --template tabs
```

If the generator refuses because `docs/` exists, scaffold in `/tmp/hp-scaffold`, then copy `app/`, `assets/`, `package.json`, `app.json`, `tsconfig.json`, and `.gitignore` into the repo and keep `docs/`.

- [ ] **Step 2: Install dependencies**

```bash
npx expo install expo-sqlite expo-haptics
npm install drizzle-orm zustand
npx expo install jest-expo
npm install -D jest @types/jest @biomejs/biome @testing-library/react-native sql.js @types/sql.js
```

- [ ] **Step 3: Configure the app, TypeScript and Jest**

Set `app.json`: `name` `Hunter Protocol`, `slug` `hunter-protocol`, `scheme` `hunterprotocol`, `android.package` `com.hunterprotocol.app`. Set `tsconfig.json` to `strict: true`, add `"baseUrl": "."` and `"paths": { "@/*": ["./*"] }`. Set `jest.config.js` to two projects so Node tests and native component tests do not fight over the environment:

```js
module.exports = {
  projects: [
    {
      displayName: 'node',
      preset: 'jest-expo',
      testEnvironment: 'node',
      testMatch: ['<rootDir>/{lib,db,stores}/**/*.test.ts'],
      moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
    },
    {
      displayName: 'native',
      preset: 'jest-expo',
      testMatch: ['<rootDir>/{components,app}/**/*.test.tsx'],
      moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },
    },
  ],
};
```

`jest.setup.ts` is empty for now.

- [ ] **Step 4: Write the failing smoke test**

`lib/smoke.test.ts`:

```ts
describe('tooling', () => {
  it('runs TypeScript tests', () => {
    expect(1 + 1).toBe(2);
  });
});
```

Run: `npx jest lib/smoke.test.ts -v`
Expected: FAIL because the test runner or config is not complete.

- [ ] **Step 5: Make the smoke test pass**

Fix the Jest config until `npx jest lib/smoke.test.ts -v` reports `PASS`.

- [ ] **Step 6: Add the network gate**

`scripts/check-network.mjs` walks the repo (skipping `node_modules`, `.git`, `android`, `ios`, `docs`) and fails on `fetch(`, `XMLHttpRequest`, `WebSocket`, `EventSource`, or `sendBeacon(` outside `src/updateCheck.ts`. `src/updateCheck.ts`:

```ts
// The only module allowed to touch the network. Not implemented in the MVP.
export async function checkForUpdate(): Promise<null> {
  return null;
}
```

Add `"check": "biome check . && tsc --noEmit && node scripts/check-network.mjs"` and `"test": "jest"` to `package.json`.

- [ ] **Step 7: Add CI and verify**

`.github/workflows/ci.yml` runs on push/PR: Node 22, `npm ci`, `npm run check`, `npm test`.

Run: `npm run check && npm test`
Expected: both pass.

- [ ] **Step 8: Commit**

```bash
git add .
git commit -m "chore: scaffold Expo app with typecheck, tests and network gate"
```

---

### Task 2: Theme, base UI, and unit conversion

**Files:**
- Create: `constants/theme.ts`
- Create: `components/ui/Screen.tsx`, `Panel.tsx`, `AppText.tsx`, `Button.tsx`
- Create: `lib/types.ts`, `lib/units.ts`
- Test: `lib/units.test.ts`

**Interfaces:**
- Produces: `theme` with `colors`, `space`, `radius`, `type`.
- Produces: `Unit = 'kg' | 'lb'`.
- Produces: `kgToDisplay(kg: number, unit: Unit): number`, `displayToKg(value: number, unit: Unit): number`, `formatLoad(kg: number, unit: Unit): string`.

- [ ] **Step 1: Write the failing unit tests**

`lib/units.test.ts`:

```ts
import { displayToKg, formatLoad, kgToDisplay } from '@/lib/units';

describe('units', () => {
  it('converts kg to lb to one decimal', () => {
    expect(kgToDisplay(100, 'lb')).toBe(220.5);
  });
  it('converts lb back to kg to two decimals', () => {
    expect(displayToKg(220.5, 'lb')).toBe(100);
  });
  it('round-trips within 0.1 kg', () => {
    const kg = 72.5;
    expect(Math.abs(displayToKg(kgToDisplay(kg, 'lb'), 'lb') - kg)).toBeLessThan(0.1);
  });
  it('formats a load with its unit', () => {
    expect(formatLoad(60, 'kg')).toBe('60 kg');
    expect(formatLoad(60, 'lb')).toBe('132.3 lb');
  });
  it('leaves kg unchanged', () => {
    expect(kgToDisplay(60, 'kg')).toBe(60);
    expect(displayToKg(60, 'kg')).toBe(60);
  });
});
```

Run: `npx jest lib/units.test.ts -v`
Expected: FAIL with "Cannot find module '@/lib/units'".

- [ ] **Step 2: Implement units and types**

`lib/types.ts` defines `Goal`, `Experience`, `Equipment`, `Unit`, `Pattern`, `ProfileInput`, `Exercise`, `TemplateExercise`, `TemplateDay`, `ProgramTemplate`. Copy the exact shapes from the spec §5.3 and §5.8. `lib/units.ts` uses `LB_PER_KG = 2.2046226218`; round display to 1 decimal and stored kg to 2 decimals.

- [ ] **Step 3: Run the unit tests**

Run: `npx jest lib/units.test.ts -v`
Expected: PASS.

- [ ] **Step 4: Add the theme and base components**

`constants/theme.ts` exports the palette from the spec: `bg '#0B0D10'`, `surface '#14181D'`, `border '#2A3138'`, `text '#E8E4DA'`, `muted '#8A9199'`, `accent '#D08A3E'`, `accentDim '#7A4E22'`, `data '#8FD3C7'`, `danger '#C4574A'`, `success '#7FA86A'`. Use system monospace for headings (`Platform.select({ ios: 'Menlo', android: 'monospace' })`) and the system sans for body.

`Screen` wraps `SafeAreaView` with the background and horizontal padding. `Panel` is a bordered `View` with `surface` and `radius`. `AppText` takes `variant: 'title' | 'heading' | 'body' | 'mono' | 'label'` and optional `muted`. `Button` takes `label`, `onPress`, `variant: 'primary' | 'ghost' | 'danger'`, `disabled`.

- [ ] **Step 5: Verify and commit**

Run: `npm run check && npm test`
Expected: pass.

```bash
git add .
git commit -m "feat: add theme, base UI and unit conversion"
```

---

### Task 3: Database schema, migrations, and test harness

**Files:**
- Create: `db/schema.ts`, `db/migrations.ts`, `db/client.ts`, `db/testDb.ts`
- Test: `db/schema.test.ts`

**Interfaces:**
- Produces: tables `profile`, `exercises`, `programs`, `program_days`, `program_exercises`, `sessions`, `sets`, `merit_events`, `stat_cache`, `settings`.
- Produces: `Db` union type in `db/types.ts` accepted by every query.
- Produces: `createTestDb(): Promise<SqlJsDatabase<typeof schema>>`.
- Produces: `migrate(sqlite: { execSync(sql: string): void }): void` (idempotent).

- [ ] **Step 1: Write the failing schema test**

`db/schema.test.ts`:

```ts
import { createTestDb } from '@/db/testDb';
import { exercises, profile, programs, sessions, sets } from '@/db/schema';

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
    const initSqlJs = (await import('sql.js')).default;
    const { migrate } = await import('@/db/migrations');
    const SQL = await initSqlJs({ locateFile: (file) => require.resolve('sql.js/dist/' + file) });
    const sqlite = new SQL.Database();
    const runner = { execSync: (sql: string) => sqlite.exec(sql) };
    migrate(runner);
    expect(() => migrate(runner)).not.toThrow();
  });
});
```

Run: `npx jest db/schema.test.ts -v`
Expected: FAIL with "Cannot find module '@/db/testDb'".

- [ ] **Step 2: Implement the schema**

`db/schema.ts` uses `sqliteTable` from `drizzle-orm/sqlite-core`. Exact columns:

- `profile`: `id` integer PK default 1, `goal` text, `experience` text, `equipment` text JSON, `daysPerWeek` integer, `preferredDays` text JSON, `sessionMinutes` integer, `limitations` text JSON, `units` text, `createdAt` integer.
- `exercises`: `id` text PK, `name`, `pattern`, `primaryMuscles` JSON, `equipment` JSON, `cues` JSON, `substitutions` JSON, `isUnilateral` integer boolean.
- `programs`: `id` text PK, `templateId`, `name`, `weeks` integer, `daysPerWeek` integer, `active` integer boolean, `equipment` JSON, `limitations` JSON, `startedAt` integer.
- `program_days`: `id` text PK, `programId` FK, `week` integer, `dayIndex` integer, `focus`, `completedAt` integer nullable.
- `program_exercises`: `id` text PK, `programDayId` FK, `exerciseId` FK, `orderIndex`, `sets`, `repMin`, `repMax`, `targetRpe` real nullable, `restSeconds`.
- `sessions`: `id` text PK, `programDayId` FK nullable, `startedAt`, `completedAt` nullable, `status`, `notes` nullable, `sessionRpe` real nullable, `energy` integer nullable.
- `sets`: `id` text PK, `sessionId` FK, `exerciseId` FK, `setIndex`, `reps`, `loadKg` real, `unit`, `rpe` real nullable, `isWarmup` integer boolean, `completedAt`. Unique index on `(sessionId, exerciseId, setIndex)`.
- `merit_events`: `id` text PK, `source`, `amount` integer, `createdAt`, `refId` text nullable, `metadata` text JSON nullable. Unique partial index on `(source, refId)` where `refId` is not null.
- `stat_cache`: `id` integer PK default 1, `strength`, `endurance`, `mobility`, `discipline`, `updatedAt`.
- `settings`: `key` text PK, `value` text.

Export inferred types: `ProfileRow`, `ExerciseRow`, `ProgramRow`, `ProgramDayRow`, `ProgramExerciseRow`, `SessionRow`, `SetRow`, `MeritEventRow`, `StatCacheRow`.

- [ ] **Step 3: Implement migrations and the test database**

`db/migrations.ts` exports `MIGRATIONS = [{ version: 1, statements: [...] }]` with `CREATE TABLE IF NOT EXISTS` and `CREATE UNIQUE INDEX IF NOT EXISTS` statements matching the schema. `migrate` runs every statement in order and then `CREATE TABLE IF NOT EXISTS schema_version` plus `INSERT OR IGNORE INTO schema_version(version) VALUES (1)`. It is safe to call repeatedly.

`db/client.ts` opens `openDatabaseSync('hunter.db')`, runs `migrate`, and exports `db = drizzle(sqlite, { schema })`.

`db/testDb.ts` loads `sql.js` with `locateFile: (file) => require.resolve('sql.js/dist/' + file)`, creates `new SQL.Database()`, calls `migrate({ execSync: (sql) => sqlite.exec(sql) })`, and returns `drizzle(sqlite, { schema })`.

`db/types.ts` exports `Db = BaseSQLiteDatabase<'sync', any, typeof schema>` so both the expo and sql.js databases satisfy it.

- [ ] **Step 4: Run the schema tests**

Run: `npx jest db/schema.test.ts -v`
Expected: PASS.

- [ ] **Step 5: Verify and commit**

Run: `npm run check && npm test`
Expected: pass.

```bash
git add db lib
git commit -m "feat: add SQLite schema, migrations and test database"
```

### Task 4: Exercise seed, program templates, selection and substitution

**Files:**
- Create: `constants/exercises.ts`, `constants/programs.ts`
- Create: `db/exercises.ts`, `lib/programGenerator.ts`
- Test: `db/exercises.test.ts`, `lib/programGenerator.test.ts`

**Interfaces:**
- Produces: `EXERCISES: Exercise[]` (at least 30 entries).
- Produces: `PROGRAM_TEMPLATES: ProgramTemplate[]` (five templates).
- Produces: `seedExercises(db: Db, exercises?: Exercise[]): void`, `listExercises(db: Db): ExerciseRow[]`, `getExercise(db: Db, id: string): ExerciseRow | null`.
- Produces: `selectTemplate(input: Pick<ProfileInput, 'goal' | 'experience' | 'equipment' | 'daysPerWeek'>): ProgramTemplate`.
- Produces: `substituteExercise(exerciseId: string, equipment: Equipment[], limitations: string[], exerciseById: Map<string, Exercise>): string`.
- Produces: `materializeWeek(template: ProgramTemplate, week: number, equipment: Equipment[], limitations: string[], exerciseById: Map<string, Exercise>): TemplateDay[]`.
- Produces: `nextProgramDay(days: ProgramDayRow[]): ProgramDayRow | null`.

- [ ] **Step 1: Write the failing exercise tests**

`db/exercises.test.ts`:

```ts
import { createTestDb } from '@/db/testDb';
import { seedExercises, listExercises, getExercise } from '@/db/exercises';

describe('exercise seed', () => {
  it('seeds at least 30 exercises and is idempotent', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const first = listExercises(db);
    expect(first.length).toBeGreaterThanOrEqual(30);
    seedExercises(db);
    expect(listExercises(db).length).toBe(first.length);
  });
  it('exposes the push-up', async () => {
    const db = await createTestDb();
    seedExercises(db);
    expect(getExercise(db, 'push-up')?.pattern).toBe('push');
  });
});
```

Run: `npx jest db/exercises.test.ts -v`
Expected: FAIL with "Cannot find module '@/db/exercises'".

- [ ] **Step 2: Create the seed data**

`constants/exercises.ts` exports `EXERCISES` with this table. Each entry also gets 2–3 short cues, a `substitutions` array, and `isUnilateral` (true for split-squat, lunge, step-up, side-plank, bird-dog; false otherwise).

| id | name | pattern | equipment |
|---|---|---|---|
| push-up | Push-Up | push | bodyweight |
| incline-push-up | Incline Push-Up | push | bodyweight |
| knee-push-up | Knee Push-Up | push | bodyweight |
| bench-press | Bench Press | push | gym |
| incline-dumbbell-press | Incline Dumbbell Press | push | dumbbells, gym |
| overhead-press | Overhead Press | push | dumbbells, gym |
| dip | Dip | push | bodyweight, gym |
| pull-up | Pull-Up | pull | gym |
| chin-up | Chin-Up | pull | gym |
| inverted-row | Inverted Row | pull | bodyweight, bands |
| dumbbell-row | Dumbbell Row | pull | dumbbells, gym |
| barbell-row | Barbell Row | pull | gym |
| face-pull | Face Pull | pull | bands, gym |
| band-pull-apart | Band Pull-Apart | pull | bands |
| dumbbell-curl | Dumbbell Curl | pull | dumbbells |
| bodyweight-squat | Bodyweight Squat | squat | bodyweight |
| goblet-squat | Goblet Squat | squat | dumbbells, gym |
| barbell-squat | Barbell Squat | squat | gym |
| calf-raise | Calf Raise | squat | bodyweight, dumbbells |
| split-squat | Split Squat | lunge | bodyweight, dumbbells |
| lunge | Lunge | lunge | bodyweight, dumbbells |
| step-up | Step-Up | lunge | bodyweight, dumbbells |
| glute-bridge | Glute Bridge | hinge | bodyweight |
| romanian-deadlift | Romanian Deadlift | hinge | dumbbells, gym |
| deadlift | Deadlift | hinge | gym |
| lateral-raise | Lateral Raise | push | dumbbells |
| plank | Plank | core | bodyweight |
| side-plank | Side Plank | core | bodyweight |
| dead-bug | Dead Bug | core | bodyweight |
| hollow-hold | Hollow Hold | core | bodyweight |
| superman | Superman | core | bodyweight |
| mountain-climber | Mountain Climber | core | bodyweight |
| burpee | Burpee | push | bodyweight |
| leg-raise | Leg Raise | core | bodyweight |
| mobility-flow | Mobility Flow | mobility | bodyweight |
| walk | Walk | carry | bodyweight |
| run | Run | carry | bodyweight |

Substitution chains must include a bodyweight terminus for every pattern:

```ts
bench-press -> [incline-dumbbell-press, push-up, knee-push-up]
incline-dumbbell-press -> [push-up, knee-push-up]
overhead-press -> [incline-dumbbell-press, push-up]
dip -> [push-up, knee-push-up]
pull-up -> [inverted-row, band-pull-apart]
chin-up -> [inverted-row, band-pull-apart]
barbell-row -> [dumbbell-row, inverted-row]
dumbbell-row -> [inverted-row]
face-pull -> [band-pull-apart, inverted-row]
dumbbell-curl -> [inverted-row]
barbell-squat -> [goblet-squat, bodyweight-squat]
goblet-squat -> [bodyweight-squat]
romanian-deadlift -> [glute-bridge, superman]
deadlift -> [romanian-deadlift, glute-bridge]
lateral-raise -> [band-pull-apart, push-up]
```

`constants/programs.ts` exports the five templates from the spec. Each day is `{ focus, exercises: [{ exerciseId, sets, repMin, repMax, targetRpe, restSeconds }] }`. Use `targetRpe: 8` for strength work and `null` for bodyweight/core, and `restSeconds: 90` for compounds, `60` for accessories, `45` for core.

- `full-body-foundation` (3 days): A `goblet-squat, push-up, dumbbell-row, plank`; B `glute-bridge, overhead-press, inverted-row, dead-bug`; C `split-squat, incline-push-up, band-pull-apart, side-plank`.
- `upper-lower` (4 days): Upper A `bench-press, barbell-row, overhead-press, pull-up, face-pull`; Lower A `barbell-squat, romanian-deadlift, split-squat, calf-raise, plank`; Upper B `incline-dumbbell-press, dumbbell-row, lateral-raise, chin-up, dip`; Lower B `deadlift, goblet-squat, lunge, leg-raise, side-plank`.
- `push-pull-legs` (3 days): Push `bench-press, overhead-press, incline-dumbbell-press, lateral-raise, dip`; Pull `barbell-row, pull-up, face-pull, dumbbell-row, dumbbell-curl`; Legs `barbell-squat, romanian-deadlift, lunge, calf-raise, plank`.
- `home-full-body` (3 days): A `push-up, bodyweight-squat, inverted-row, plank`; B `incline-push-up, split-squat, band-pull-apart, dead-bug`; C `knee-push-up, glute-bridge, superman, side-plank`.
- `minimalist-strength` (2 days): A `goblet-squat, push-up, dumbbell-row, plank`; B `romanian-deadlift, overhead-press, pull-up, dead-bug`.

Every template is `weeks: 8`.

- [ ] **Step 3: Implement the exercise queries**

`db/exercises.ts` uses `insert(exercises).values(...).onConflictDoNothing()` and returns rows ordered by name. Run the tests: `npx jest db/exercises.test.ts -v` — expected PASS.

- [ ] **Step 4: Write the failing generator tests**

`lib/programGenerator.test.ts`:

```ts
import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { materializeWeek, selectTemplate, substituteExercise } from '@/lib/programGenerator';

const map = new Map(EXERCISES.map((e) => [e.id, e]));
const base = { experience: 'beginner' as const, limitations: [] };

describe('template selection', () => {
  it('picks upper/lower for gym four days', () => {
    expect(selectTemplate({ ...base, goal: 'strength', equipment: ['gym'], daysPerWeek: 4 }).id).toBe('upper-lower');
  });
  it('picks push/pull/legs for gym three days and muscle', () => {
    expect(selectTemplate({ ...base, goal: 'muscle', equipment: ['gym'], daysPerWeek: 3 }).id).toBe('push-pull-legs');
  });
  it('picks minimalist for gym two days', () => {
    expect(selectTemplate({ ...base, goal: 'strength', equipment: ['gym'], daysPerWeek: 2 }).id).toBe('minimalist-strength');
  });
  it('picks home full body for bodyweight three days', () => {
    expect(selectTemplate({ ...base, goal: 'general', equipment: ['bodyweight'], daysPerWeek: 3 }).id).toBe('home-full-body');
  });
  it('picks full body foundation for bodyweight two days', () => {
    expect(selectTemplate({ ...base, goal: 'general', equipment: ['bodyweight'], daysPerWeek: 2 }).id).toBe('full-body-foundation');
  });
});

describe('substitution', () => {
  it('turns a barbell squat into a bodyweight squat', () => {
    expect(substituteExercise('barbell-squat', ['bodyweight'], [], map)).toBe('bodyweight-squat');
  });
  it('turns a bench press into a push-up', () => {
    expect(substituteExercise('bench-press', ['bodyweight'], [], map)).toBe('push-up');
  });
  it('never returns a gym-only exercise for a bodyweight user', () => {
    const ids = ['barbell-squat', 'bench-press', 'deadlift', 'pull-up', 'barbell-row', 'face-pull'];
    for (const id of ids) {
      const chosen = map.get(substituteExercise(id, ['bodyweight'], [], map))!;
      expect(chosen.equipment).toContain('bodyweight');
    }
  });
});

describe('materializeWeek', () => {
  it('keeps every exercise available to a bodyweight user', () => {
    const template = PROGRAM_TEMPLATES.find((t) => t.id === 'upper-lower')!;
    const week = materializeWeek(template, 0, ['bodyweight'], [], map);
    for (const day of week) {
      for (const item of day.exercises) {
        expect(map.get(item.exerciseId)!.equipment).toContain('bodyweight');
      }
    }
  });
  it('returns the same number of days as the template', () => {
    const template = PROGRAM_TEMPLATES[0];
    expect(materializeWeek(template, 0, ['gym'], [], map)).toHaveLength(template.days.length);
  });
});
```

Run: `npx jest lib/programGenerator.test.ts -v`
Expected: FAIL with "Cannot find module '@/lib/programGenerator'".

- [ ] **Step 5: Implement selection, substitution and materialization**

`selectTemplate` uses this exact order:

```ts
if (input.equipment.includes('gym')) {
  if (input.daysPerWeek >= 4) return byId('upper-lower');
  if (input.daysPerWeek === 3) return input.goal === 'strength' ? byId('minimalist-strength') : byId('push-pull-legs');
  return byId('minimalist-strength');
}
if (input.daysPerWeek >= 3) return byId('home-full-body');
return byId('full-body-foundation');
```

`substituteExercise` returns the original if its equipment intersects `equipment` and its id is not in `limitations`. Otherwise it breadth-first walks the substitution chain and returns the first eligible exercise. If none is eligible, it returns `FALLBACK_BY_PATTERN[pattern]` (`push-up`, `inverted-row`, `bodyweight-squat`, `glute-bridge`, `split-squat`, `dead-bug`, `walk`, `mobility-flow`). It must always terminate.

`materializeWeek` maps each template day, substitutes every exercise, and removes duplicate exercise ids within a day while preserving order. It returns `TemplateDay[]` with the same number of days as the template.

`nextProgramDay(days)` sorts by `week`, then `dayIndex`, and returns the first row with `completedAt === null`; otherwise `null`.

- [ ] **Step 6: Run the generator tests and commit**

Run: `npx jest lib/programGenerator.test.ts db/exercises.test.ts -v`
Expected: PASS.

```bash
git add constants db lib
git commit -m "feat: seed exercises and generate equipment-aware programs"
```

---

### Task 5: Profile persistence, onboarding store and route guard

**Files:**
- Create: `db/profile.ts`, `db/programs.ts`, `stores/onboardingStore.ts`, `lib/routing.ts`
- Create: `app/onboarding/_layout.tsx`, `index.tsx`, `goal.tsx`, `experience.tsx`, `equipment.tsx`, `schedule.tsx`, `limitations.tsx`
- Modify: `app/index.tsx`, `app/_layout.tsx`
- Test: `db/profile.test.ts`, `stores/onboardingStore.test.ts`, `lib/routing.test.ts`

**Interfaces:**
- Produces: `saveProfile(db: Db, input: ProfileInput, now?: number): void`, `getProfile(db: Db): ProfileRow | null`.
- Produces: `getActiveProgram(db: Db): ProgramRow | null` (the rest of the program queries arrive in Task 6).
- Produces: `useOnboardingStore` with `{ draft: Partial<ProfileInput>, set, reset }`.
- Produces: `initialRoute(profile: ProfileRow | null, program: ProgramRow | null): '/(onboarding)' | '/(onboarding)/first-session' | '/(tabs)'`.

- [ ] **Step 1: Write the failing profile tests**

`db/profile.test.ts`:

```ts
import { createTestDb } from '@/db/testDb';
import { getProfile, saveProfile } from '@/db/profile';
import type { ProfileInput } from '@/lib/types';

const input: ProfileInput = {
  goal: 'strength',
  experience: 'beginner',
  equipment: ['gym'],
  daysPerWeek: 4,
  preferredDays: [1, 3, 5, 6],
  sessionMinutes: 60,
  limitations: [],
  units: 'kg',
};

describe('profile', () => {
  it('returns null before onboarding', async () => {
    const db = await createTestDb();
    expect(getProfile(db)).toBeNull();
  });
  it('round-trips a profile', async () => {
    const db = await createTestDb();
    saveProfile(db, input);
    expect(getProfile(db)).toMatchObject({ goal: 'strength', daysPerWeek: 4, units: 'kg' });
  });
  it('replaces the single profile row', async () => {
    const db = await createTestDb();
    saveProfile(db, input);
    saveProfile(db, { ...input, goal: 'general' });
    expect(getProfile(db)?.goal).toBe('general');
  });
});
```

Run: `npx jest db/profile.test.ts -v`
Expected: FAIL with "Cannot find module '@/db/profile'".

- [ ] **Step 2: Implement profile persistence**

`saveProfile` serialises `equipment`, `preferredDays` and `limitations` to JSON and upserts row `id = 1`. `getProfile` parses them back. Use `onConflictDoUpdate`.

- [ ] **Step 3: Write the failing store and routing tests**

`stores/onboardingStore.test.ts`:

```ts
import { useOnboardingStore } from '@/stores/onboardingStore';

describe('onboarding store', () => {
  beforeEach(() => useOnboardingStore.getState().reset());
  it('starts empty', () => {
    expect(useOnboardingStore.getState().draft).toEqual({});
  });
  it('sets and resets fields', () => {
    useOnboardingStore.getState().set('goal', 'muscle');
    expect(useOnboardingStore.getState().draft.goal).toBe('muscle');
    useOnboardingStore.getState().reset();
    expect(useOnboardingStore.getState().draft).toEqual({});
  });
});
```

`lib/routing.test.ts`:

```ts
import { initialRoute } from '@/lib/routing';
import type { ProfileRow, ProgramRow } from '@/db/schema';

const profile = { id: 1 } as ProfileRow;
const program = { id: 'p1' } as ProgramRow;

describe('initial route', () => {
  it('sends a new user to onboarding', () => {
    expect(initialRoute(null, null)).toBe('/(onboarding)');
  });
  it('sends a profiled user without a program to first session', () => {
    expect(initialRoute(profile, null)).toBe('/(onboarding)/first-session');
  });
  it('sends a ready user to the tabs', () => {
    expect(initialRoute(profile, program)).toBe('/(tabs)');
  });
});
```

Run: `npx jest stores/onboardingStore.test.ts lib/routing.test.ts -v`
Expected: FAIL.

- [ ] **Step 4: Implement the store and route guard**

`useOnboardingStore` is a Zustand store with `draft: {}`, `set(key, value)` merging one field, and `reset()` restoring `{}`. `initialRoute` returns the three values above. `db/programs.ts` implements only `getActiveProgram` in this task: it selects `active = true` ordered by `startedAt` descending, limit 1. `app/index.tsx` reads `getProfile(db)` and `getActiveProgram(db)` and renders `<Redirect href={initialRoute(...)} />`.

- [ ] **Step 5: Build the onboarding screens**

`app/onboarding/index.tsx` shows the System boot copy and a **Begin calibration** button to `/onboarding/goal`. Each subsequent screen sets one field and pushes the next. `schedule.tsx` collects `daysPerWeek`, `preferredDays` (multi-select weekdays), and `sessionMinutes`. `limitations.tsx` offers `knees`, `shoulders`, `back`, `none` and writes the array. Every screen has a back control and keeps the draft in the store.

Use `AppText`, `Panel`, `Button` and `Screen`. Do not add business logic to the screens.

- [ ] **Step 6: Verify and commit**

Run: `npm run check && npm test`
Expected: pass.

```bash
git add db stores lib app
git commit -m "feat: persist profile and add onboarding route guard"
```

---

### Task 6: Program creation and first-week materialization

**Files:**
- Create: `db/programs.ts`
- Modify: `app/onboarding/first-session.tsx`
- Test: `db/programs.test.ts`

**Interfaces:**
- Consumes: `ProgramTemplate`, `materializeWeek`, `nextProgramDay`, `seedExercises`.
- Produces: `createProgram(db: Db, input: { template: ProgramTemplate; equipment: Equipment[]; limitations: string[]; exerciseById: Map<string, Exercise>; now?: number }): string`.
- Produces: `getActiveProgram(db: Db): ProgramRow | null`, `listProgramDays(db: Db, programId: string): ProgramDayRow[]`, `getNextProgramDay(db: Db, programId: string): ProgramDayRow | null`, `markProgramDayComplete(db: Db, programDayId: string, now?: number): void`.

- [ ] **Step 1: Write the failing program tests**

`db/programs.test.ts`:

```ts
import { createTestDb } from '@/db/testDb';
import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { seedExercises } from '@/db/exercises';
import { saveProfile } from '@/db/profile';
import { createProgram, getActiveProgram, getNextProgramDay, listProgramDays, markProgramDayComplete } from '@/db/programs';
import { programExercises } from '@/db/schema';

const map = new Map(EXERCISES.map((e) => [e.id, e]));

describe('programs', () => {
  it('creates one active program with the template days', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES.find((t) => t.id === 'home-full-body')!;
    const id = createProgram(db, { template, equipment: ['bodyweight'], limitations: [], exerciseById: map });
    expect(getActiveProgram(db)?.id).toBe(id);
    expect(listProgramDays(db, id)).toHaveLength(template.days.length);
  });
  it('advances to the next incomplete day', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES[0];
    const id = createProgram(db, { template, equipment: ['gym'], limitations: [], exerciseById: map });
    const first = getNextProgramDay(db, id)!;
    expect(first.dayIndex).toBe(0);
    markProgramDayComplete(db, first.id);
    expect(getNextProgramDay(db, id)?.dayIndex).toBe(1);
  });
  it('never stores a gym-only exercise for a bodyweight program', async () => {
    const db = await createTestDb();
    seedExercises(db);
    const template = PROGRAM_TEMPLATES.find((t) => t.id === 'upper-lower')!;
    const id = createProgram(db, { template, equipment: ['bodyweight'], limitations: [], exerciseById: map });
    const day = listProgramDays(db, id)[0];
    const rows = db.select().from(programExercises).all().filter((r) => r.programDayId === day.id);
    for (const row of rows) {
      expect(map.get(row.exerciseId)!.equipment).toContain('bodyweight');
    }
  });
});
```

Run: `npx jest db/programs.test.ts -v`
Expected: FAIL with "Cannot find module '@/db/programs'".

- [ ] **Step 2: Implement program creation**

`createProgram` generates ids with `crypto.randomUUID()`, inserts the `programs` row (`active: true`), materialises **week 0 only** with `materializeWeek`, inserts each `program_days` row and its `program_exercises`, and returns the program id. `getActiveProgram` selects `active = true` ordered by `startedAt` descending, limit 1. `markProgramDayComplete` sets `completedAt`.

- [ ] **Step 3: Wire onboarding completion**

`app/onboarding/first-session.tsx` reads the draft, validates that all required fields exist, calls `saveProfile`, `seedExercises` (idempotent), `selectTemplate`, and `createProgram`, then `router.replace('/(tabs)')`. If a field is missing, route back to that step instead of creating a partial profile.

- [ ] **Step 4: Run the tests**

Run: `npx jest db/programs.test.ts -v`
Expected: PASS.

- [ ] **Step 5: Verify and commit**

Run: `npm run check && npm test`
Expected: pass.

```bash
git add db app
git commit -m "feat: create program and materialise the first week"
```

### Task 7: Merit, stats, tiers and input validation

**Files:**
- Create: `lib/merit.ts`, `lib/stats.ts`, `lib/tiers.ts`, `lib/validation.ts`
- Test: `lib/merit.test.ts`, `lib/stats.test.ts`, `lib/tiers.test.ts`, `lib/validation.test.ts`

**Interfaces:**
- Produces: `MERIT_PER_LEVEL = 300`, `MERIT_PER_SESSION = 25`.
- Produces: `setMerit(reps: number, isWarmup: boolean): number`.
- Produces: `levelForMerit(total: number): number`, `meritForNextLevel(level: number): number`, `meritIntoLevel(total: number): { level: number; into: number; needed: number }`.
- Produces: `StatTotals` and `deriveStats(sets: Array<{ reps: number; loadKg: number; isWarmup: boolean }>, completedSessions: number, contractMinutes?: number): StatTotals`.
- Produces: `tierForLevel(level: number): { tier: number; name: string }`.
- Produces: `assertValidSet(input: { reps: number; loadKg: number; setIndex: number; rpe: number | null }): void`.

- [ ] **Step 1: Write the failing merit tests**

`lib/merit.test.ts`:

```ts
import { levelForMerit, meritForNextLevel, meritIntoLevel, setMerit } from '@/lib/merit';

describe('merit', () => {
  it('gives 5 + reps for a working set', () => {
    expect(setMerit(8, false)).toBe(13);
  });
  it('gives zero for a warm-up set', () => {
    expect(setMerit(8, true)).toBe(0);
  });
  it('levels every 300 merit', () => {
    expect(levelForMerit(0)).toBe(1);
    expect(levelForMerit(299)).toBe(1);
    expect(levelForMerit(300)).toBe(2);
    expect(levelForMerit(900)).toBe(4);
  });
  it('reports progress into the level', () => {
    expect(meritIntoLevel(310)).toEqual({ level: 2, into: 10, needed: 300 });
  });
  it('reports the next threshold', () => {
    expect(meritForNextLevel(1)).toBe(300);
    expect(meritForNextLevel(2)).toBe(600);
  });
});
```

Run: `npx jest lib/merit.test.ts -v`
Expected: FAIL with "Cannot find module '@/lib/merit'".

- [ ] **Step 2: Implement merit**

`setMerit` returns `isWarmup ? 0 : 5 + reps`. `levelForMerit` returns `Math.floor(total / 300) + 1`. `meritForNextLevel` returns `level * 300`. `meritIntoLevel` returns `{ level, into: total % 300, needed: 300 }`.

- [ ] **Step 3: Write the failing stats, tier and validation tests**

`lib/stats.test.ts`:

```ts
import { deriveStats } from '@/lib/stats';

describe('stats', () => {
  it('derives strength, endurance and discipline from working sets', () => {
    const sets = [
      { reps: 10, loadKg: 50, isWarmup: false },
      { reps: 5, loadKg: 100, isWarmup: false },
      { reps: 10, loadKg: 100, isWarmup: true },
    ];
    expect(deriveStats(sets, 2)).toEqual({ strength: 10, endurance: 2, mobility: 0, discipline: 10 });
  });
  it('adds mobility minutes without changing strength', () => {
    expect(deriveStats([], 0, 20)).toEqual({ strength: 0, endurance: 10, mobility: 20, discipline: 0 });
  });
});
```

`lib/tiers.test.ts`:

```ts
import { tierForLevel } from '@/lib/tiers';

describe('tiers', () => {
  it('maps levels to tiers at the spec boundaries', () => {
    expect(tierForLevel(1)).toEqual({ tier: 1, name: 'Initiate' });
    expect(tierForLevel(5)).toEqual({ tier: 2, name: 'Aspirant' });
    expect(tierForLevel(12)).toEqual({ tier: 3, name: 'Adept' });
    expect(tierForLevel(22)).toEqual({ tier: 4, name: 'Veteran' });
    expect(tierForLevel(35)).toEqual({ tier: 5, name: 'Elite' });
    expect(tierForLevel(50)).toEqual({ tier: 6, name: 'Master' });
    expect(tierForLevel(70)).toEqual({ tier: 7, name: 'Apex' });
  });
});
```

`lib/validation.test.ts`:

```ts
import { assertValidSet } from '@/lib/validation';

describe('set validation', () => {
  it('accepts a normal set', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: 60, setIndex: 0, rpe: 8 })).not.toThrow();
  });
  it('rejects zero reps', () => {
    expect(() => assertValidSet({ reps: 0, loadKg: 0, setIndex: 0, rpe: null })).toThrow('INVALID_REPS');
  });
  it('rejects negative load', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: -1, setIndex: 0, rpe: null })).toThrow('INVALID_LOAD');
  });
  it('rejects a negative set index', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: 0, setIndex: -1, rpe: null })).toThrow('INVALID_SET_INDEX');
  });
  it('rejects an out-of-range RPE', () => {
    expect(() => assertValidSet({ reps: 10, loadKg: 0, setIndex: 0, rpe: 11 })).toThrow('INVALID_RPE');
  });
});
```

Run: `npx jest lib/stats.test.ts lib/tiers.test.ts lib/validation.test.ts -v`
Expected: FAIL.

- [ ] **Step 4: Implement stats, tiers and validation**

`deriveStats`:
- `strength = Math.round(sum(loadKg * reps for non-warmup) / 100)`.
- `endurance = Math.round(sum(reps for non-warmup) / 10) + Math.round(contractMinutes / 2)`.
- `mobility = contractMinutes`.
- `discipline = completedSessions * 5`.

`tierForLevel` returns the last tier whose gate is `<= level`; gates are `[1, 5, 12, 22, 35, 50, 70]` with names `Initiate, Aspirant, Adept, Veteran, Elite, Master, Apex`.

`assertValidSet` throws the exact strings above when `reps` is not an integer in `1..1000`, `loadKg` is not in `0..1000`, `setIndex` is not an integer in `0..99`, or `rpe` is neither `null` nor in `1..10`.

- [ ] **Step 5: Run the tests and commit**

Run: `npx jest lib/merit.test.ts lib/stats.test.ts lib/tiers.test.ts lib/validation.test.ts -v`
Expected: PASS.

```bash
git add lib
git commit -m "feat: add merit, stats, tiers and set validation"
```

---

### Task 8: Session persistence and session screen

**Files:**
- Create: `db/sessions.ts`, `db/merit.ts`, `stores/sessionStore.ts`
- Create: `app/session/[id].tsx`
- Create: `components/session/ExerciseHeader.tsx`, `SetLogger.tsx`, `RestTimer.tsx`
- Test: `db/sessions.test.ts`, `stores/sessionStore.test.ts`

**Interfaces:**
- Produces: `startSession(db: Db, programDayId: string, now?: number): string`.
- Produces: `getActiveSession(db: Db): SessionRow | null`.
- Produces: `logSet(db: Db, input: LogSetInput): LogSetResult` where `LogSetInput = { sessionId; exerciseId; setIndex; reps; loadKg; unit; rpe; isWarmup; now? }` and `LogSetResult = { setId: string; merit: number; duplicate: boolean }`.
- Produces: `completeSession(db: Db, sessionId: string, input: { energy: number; sessionRpe: number | null; now?: number }): CompleteSessionResult` where the result is `{ sessionId; merit; totalMerit; levelBefore; levelAfter; levelUp; alreadyCompleted; stats }`.
- Produces: `getSessionDetail(db: Db, sessionId: string): SessionDetail | null` where `SessionDetail = { session; programDay; exercises: Array<{ exercise; prescription; sets }> }`.
- Produces: `recordMerit(db, source, amount, refId, metadata?, now?): void`, `totalMerit(db): number`, `refreshStatCache(db): StatTotals`.
- Produces: `useSessionStore` with `{ restEndsAt: number | null; startRest(seconds: number): void; clearRest(): void }`.

- [ ] **Step 1: Write the failing session tests**

`db/sessions.test.ts`:

```ts
import { createTestDb } from '@/db/testDb';
import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { seedExercises } from '@/db/exercises';
import { saveProfile } from '@/db/profile';
import { createProgram, getNextProgramDay } from '@/db/programs';
import { startSession, getActiveSession, logSet, completeSession, getSessionDetail } from '@/db/sessions';
import { totalMerit } from '@/db/merit';
import type { ProfileInput } from '@/lib/types';

const map = new Map(EXERCISES.map((e) => [e.id, e]));
const profileInput: ProfileInput = {
  goal: 'general', experience: 'beginner', equipment: ['bodyweight'],
  daysPerWeek: 3, preferredDays: [1, 3, 5], sessionMinutes: 40,
  limitations: [], units: 'kg',
};

async function setup() {
  const db = await createTestDb();
  seedExercises(db);
  saveProfile(db, profileInput);
  const template = PROGRAM_TEMPLATES.find((t) => t.id === 'home-full-body')!;
  const programId = createProgram(db, { template, equipment: ['bodyweight'], limitations: [], exerciseById: map });
  const day = getNextProgramDay(db, programId)!;
  return { db, day };
}

describe('sessions', () => {
  it('starts and finds an active session', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    expect(getActiveSession(db)?.id).toBe(id);
  });
  it('logs a set and records 5 + reps merit', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    const result = logSet(db, { sessionId: id, exerciseId: 'push-up', setIndex: 0, reps: 10, loadKg: 0, unit: 'kg', rpe: null, isWarmup: false });
    expect(result).toMatchObject({ merit: 15, duplicate: false });
    expect(totalMerit(db)).toBe(15);
  });
  it('does not double-count a duplicate set', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    const input = { sessionId: id, exerciseId: 'push-up', setIndex: 0, reps: 10, loadKg: 0, unit: 'kg' as const, rpe: null, isWarmup: false };
    logSet(db, input);
    const again = logSet(db, input);
    expect(again.duplicate).toBe(true);
    expect(again.merit).toBe(0);
    expect(totalMerit(db)).toBe(15);
  });
  it('rejects an invalid set', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    expect(() => logSet(db, { sessionId: id, exerciseId: 'push-up', setIndex: 0, reps: 0, loadKg: 0, unit: 'kg', rpe: null, isWarmup: false })).toThrow('INVALID_REPS');
  });
  it('completes once and marks the program day complete', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    logSet(db, { sessionId: id, exerciseId: 'push-up', setIndex: 0, reps: 10, loadKg: 0, unit: 'kg', rpe: null, isWarmup: false });
    const result = completeSession(db, id, { energy: 4, sessionRpe: 7 });
    expect(result).toMatchObject({ merit: 25, levelBefore: 1, levelAfter: 1, levelUp: false, alreadyCompleted: false });
    expect(totalMerit(db)).toBe(40);
    const again = completeSession(db, id, { energy: 4, sessionRpe: 7 });
    expect(again.alreadyCompleted).toBe(true);
    expect(totalMerit(db)).toBe(40);
  });
  it('returns the logged sets in session detail', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    logSet(db, { sessionId: id, exerciseId: 'push-up', setIndex: 0, reps: 10, loadKg: 0, unit: 'kg', rpe: null, isWarmup: false });
    const detail = getSessionDetail(db, id)!;
    expect(detail.exercises[0].sets).toHaveLength(1);
  });
});
```

`stores/sessionStore.test.ts`:

```ts
import { useSessionStore } from '@/stores/sessionStore';

describe('session store', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-03T10:00:00Z'));
    useSessionStore.getState().clearRest();
  });
  it('starts and clears a rest timer', () => {
    useSessionStore.getState().startRest(90);
    expect(useSessionStore.getState().restEndsAt).toBe(Date.now() + 90_000);
    useSessionStore.getState().clearRest();
    expect(useSessionStore.getState().restEndsAt).toBeNull();
  });
});
```

Run: `npx jest db/sessions.test.ts stores/sessionStore.test.ts -v`
Expected: FAIL.

- [ ] **Step 2: Implement merit persistence**

`db/merit.ts`:
- `recordMerit` inserts a `merit_events` row with `crypto.randomUUID()`. If `refId` is non-null and a row with the same `(source, refId)` exists, return without inserting.
- `totalMerit` sums `amount`.
- `refreshStatCache` reads every non-warmup set joined to a completed session, plus the completed session count, calls `deriveStats`, and upserts `stat_cache` row `id = 1`.

- [ ] **Step 3: Implement session persistence**

`startSession` inserts a `sessions` row with `status: 'active'`, `startedAt: now`. `getActiveSession` returns the newest `status = 'active'` row.

`logSet` calls `assertValidSet` first. It checks for an existing `(sessionId, exerciseId, setIndex)` row; if present, returns `{ setId, merit: 0, duplicate: true }`. Otherwise it inserts the set, calls `setMerit(reps, isWarmup)`, records a `merit_events` row with `source: 'set'` and `refId: setId`, and returns the merit.

`completeSession` loads the session. If it is already completed, it returns the current summary with `merit: 0`, `alreadyCompleted: true`. Otherwise it records the session bonus `MERIT_PER_SESSION` with `source: 'session'`, `refId: sessionId`, sets `status: 'completed'`, `completedAt`, `energy`, `sessionRpe`, calls `markProgramDayComplete` when `programDayId` is present, calls `refreshStatCache`, and returns the summary. `levelBefore` is computed from `totalMerit` before the session bonus; `levelAfter` after. `levelUp = levelAfter > levelBefore`.

`getSessionDetail` joins the session, program day, program exercises, exercises and sets. Sets are ordered by `setIndex`.

- [ ] **Step 4: Build the session store and screen**

`useSessionStore` holds only `restEndsAt`, `startRest(seconds)` and `clearRest()`.

`app/session/[id].tsx` loads `getSessionDetail(db, id)`. It finds the first exercise whose logged sets are fewer than its prescription. The screen shows `ExerciseHeader` (name, set x of y), `SetLogger` (reps stepper 1–100, load stepper by 2.5 kg / 5 lb, RPE chips 6–10 plus "—", **Log Set**), and `RestTimer` when `restEndsAt` is in the future. After logging, it starts the prescription's rest, advances the set, and haptics via `expo-haptics`. The **Finish session** button opens a small modal for energy (1–5) and session RPE, calls `completeSession`, and `router.replace({ pathname: '/recap', params: { sessionId: id } })`. If the session is already completed, redirect to recap.

The load input displays `kgToDisplay` and passes `displayToKg` to `logSet`, so `loadKg` is always canonical.

- [ ] **Step 5: Run the tests**

Run: `npx jest db/sessions.test.ts stores/sessionStore.test.ts -v`
Expected: PASS.

- [ ] **Step 6: Verify and commit**

Run: `npm run check && npm test`
Expected: pass.

```bash
git add db stores app components
git commit -m "feat: add resumable session logging and rest timer"
```

---

### Task 9: Hub state and Hub screen

**Files:**
- Create: `lib/hub.ts`, `db/hub.ts`
- Create: `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`
- Create: `components/hub/MainQuestCard.tsx`, `SideQuestCard.tsx`
- Test: `lib/hub.test.ts`, `db/hub.test.ts`

**Interfaces:**
- Produces: `HubState = { kind: 'onboarding' } | { kind: 'resume'; sessionId: string } | { kind: 'main'; day: ProgramDayRow; minutes: number; exerciseCount: number } | { kind: 'rest'; next: ProgramDayRow | null }`.
- Produces: `hubState(input: { profile: ProfileRow | null; activeSession: SessionRow | null; nextDay: ProgramDayRow | null; today: number; preferredDays: number[]; sessionMinutes?: number; exerciseCount?: number }): HubState`.
- Produces: `loadHubData(db: Db, today?: number): HubData` with `{ profile, program, nextDay, activeSession, totalMerit, level, tier, stats, state }`.

- [ ] **Step 1: Write the failing Hub state tests**

`lib/hub.test.ts`:

```ts
import { hubState } from '@/lib/hub';
import type { ProfileRow, ProgramDayRow, SessionRow } from '@/db/schema';

const profile = { id: 1 } as ProfileRow;
const day = { id: 'd1', week: 0, dayIndex: 0, focus: 'Push', completedAt: null } as ProgramDayRow;
const session = { id: 's1', status: 'active' } as SessionRow;

describe('hub state', () => {
  it('sends new users to onboarding', () => {
    expect(hubState({ profile: null, activeSession: null, nextDay: null, today: 1, preferredDays: [] })).toEqual({ kind: 'onboarding' });
  });
  it('resumes an active session', () => {
    expect(hubState({ profile, activeSession: session, nextDay: day, today: 1, preferredDays: [1] })).toEqual({ kind: 'resume', sessionId: 's1' });
  });
  it('shows the main quest on a preferred day', () => {
    expect(hubState({ profile, activeSession: null, nextDay: day, today: 1, preferredDays: [1] }).kind).toBe('main');
  });
  it('shows rest but keeps the next session', () => {
    expect(hubState({ profile, activeSession: null, nextDay: day, today: 2, preferredDays: [1] })).toEqual({ kind: 'rest', next: day });
  });
  it('shows rest when the program is complete', () => {
    expect(hubState({ profile, activeSession: null, nextDay: null, today: 1, preferredDays: [1] })).toEqual({ kind: 'rest', next: null });
  });
});
```

Run: `npx jest lib/hub.test.ts -v`
Expected: FAIL with "Cannot find module '@/lib/hub'".

- [ ] **Step 2: Implement `hubState`**

Order: no profile → `onboarding`; active session → `resume`; no next day → `rest` with `next: null`; `preferredDays.includes(today)` → `main` with `minutes = sessionMinutes ?? 40` and `exerciseCount ?? 4`; otherwise `rest` with the next day.

- [ ] **Step 3: Write the failing Hub data test**

`db/hub.test.ts`:

```ts
import { createTestDb } from '@/db/testDb';
import { EXERCISES } from '@/constants/exercises';
import { PROGRAM_TEMPLATES } from '@/constants/programs';
import { seedExercises } from '@/db/exercises';
import { saveProfile } from '@/db/profile';
import { createProgram } from '@/db/programs';
import { loadHubData } from '@/db/hub';

const map = new Map(EXERCISES.map((e) => [e.id, e]));

describe('hub data', () => {
  it('returns onboarding before a profile exists', async () => {
    const db = await createTestDb();
    expect(loadHubData(db, 1).state.kind).toBe('onboarding');
  });
  it('returns the main quest on a preferred day', async () => {
    const db = await createTestDb();
    seedExercises(db);
    saveProfile(db, { goal: 'general', experience: 'beginner', equipment: ['bodyweight'], daysPerWeek: 3, preferredDays: [1, 3, 5], sessionMinutes: 40, limitations: [], units: 'kg' });
    createProgram(db, { template: PROGRAM_TEMPLATES.find((t) => t.id === 'home-full-body')!, equipment: ['bodyweight'], limitations: [], exerciseById: map });
    expect(loadHubData(db, 1).state.kind).toBe('main');
  });
});
```

Run: `npx jest db/hub.test.ts -v`
Expected: FAIL.

- [ ] **Step 4: Implement `loadHubData` and the Hub screen**

`loadHubData` reads the profile, active program, next day, active session, total merit, level, tier and stat cache, then calls `hubState`. It counts exercises for the next day from `program_exercises`.

`app/(tabs)/_layout.tsx` defines Home, Journal, Status and Settings tabs with text labels and the amber active tint. `app/(tabs)/index.tsx` calls `loadHubData` in a `useFocusEffect` refresh hook. It renders the greeting (`Welcome back, Hunter.`), `Clearance {level} · Tier {tier} — {name}`, and `MainQuestCard` or a resume card. `SideQuestCard` is visible but disabled with "Side Quests come online in the next build." The **Begin** action calls `startSession` and pushes `/session/{id}`. On a rest day, the card still offers **Train anyway**, which starts the next session.

- [ ] **Step 5: Run the tests and commit**

Run: `npx jest lib/hub.test.ts db/hub.test.ts -v`
Expected: PASS.

```bash
git add lib db app components
git commit -m "feat: add hub state and main quest screen"
```

### Task 10: Recap, journal and status

**Files:**
- Modify: `db/sessions.ts`
- Create: `app/recap.tsx`, `components/recap/LevelUpBanner.tsx`
- Create: `app/(tabs)/journal/index.tsx`, `app/(tabs)/journal/[id].tsx`
- Create: `app/(tabs)/status.tsx`, `app/(tabs)/settings.tsx`
- Test: `db/sessions.test.ts` (add cases)

**Interfaces:**
- Produces: `listSessions(db: Db, limit?: number): SessionRow[]`.
- Produces: `getSessionSummary(db: Db, sessionId: string): SessionSummary | null` where `SessionSummary = { session; programDay; sets; meritEarned; totalMerit; level; tier; levelUp; stats }`.

- [ ] **Step 1: Write the failing summary tests**

Append to `db/sessions.test.ts`:

```ts
import { getSessionSummary, listSessions } from '@/db/sessions';

describe('session summary', () => {
  it('returns merit earned in the session and the current level', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    logSet(db, { sessionId: id, exerciseId: 'push-up', setIndex: 0, reps: 10, loadKg: 0, unit: 'kg', rpe: null, isWarmup: false });
    completeSession(db, id, { energy: 4, sessionRpe: 7 });
    const summary = getSessionSummary(db, id)!;
    expect(summary.meritEarned).toBe(40);
    expect(summary.totalMerit).toBe(40);
    expect(summary.level).toBe(1);
    expect(summary.tier.tier).toBe(1);
  });
  it('lists completed sessions newest first', async () => {
    const { db, day } = await setup();
    const id = startSession(db, day.id);
    completeSession(db, id, { energy: 3, sessionRpe: null });
    const sessions = listSessions(db);
    expect(sessions[0].id).toBe(id);
  });
});
```

Run: `npx jest db/sessions.test.ts -v`
Expected: FAIL with "getSessionSummary is not a function".

- [ ] **Step 2: Implement the summary and list queries**

`getSessionSummary` loads the session, its sets, the program day, the merit events whose `refId` is the session id or one of the set ids, sums `meritEarned`, and reads `totalMerit`, `levelForMerit`, `tierForLevel` and `stat_cache`. `listSessions` selects `status = 'completed'` ordered by `completedAt` descending, limited by the argument (default 50).

- [ ] **Step 3: Build the recap screen**

`app/recap.tsx` reads `sessionId`, calls `getSessionSummary`, and renders:
- `SESSION COMPLETE`
- Merit earned and total.
- `LevelUpBanner` when `summary.levelUp` is true, with `CLEARANCE INCREASED` and the new level.
- Strength / Endurance / Mobility / Discipline values.
- A list of exercises and logged sets.
- **Return to Hub** → `router.replace('/(tabs)')`.

Add `testID="recap-title"` to the heading and `testID="recap-return"` to the button.

- [ ] **Step 4: Build the journal and status screens**

`app/(tabs)/journal/index.tsx` lists completed sessions with date, focus and Merit (from the summary or a lightweight query). Tapping opens `journal/[id].tsx`, which reuses the recap layout without the level-up banner. `app/(tabs)/status.tsx` shows `Clearance {level}`, `Tier {tier} — {name}`, the four stats, total Merit, and a progress bar to the next level (`meritIntoLevel`). `app/(tabs)/settings.tsx` shows a kg/lb segmented control (updates `profile.units`), the app version, a disabled "Check for updates" row, and an "About" block with the licence.

- [ ] **Step 5: Run the tests and commit**

Run: `npx jest db/sessions.test.ts -v`
Expected: PASS.

```bash
git add db app components
git commit -m "feat: add recap, journal and status screens"
```

---

### Task 11: Acceptance flow, Maestro script and release check

**Files:**
- Create: `.maestro/onboarding-session.yaml`
- Modify: `README.md`
- Modify: screens as needed to add stable `testID`s.

**Interfaces:**
- Produces: a repeatable acceptance path from fresh install to recap.
- Produces: a debug Android build that runs the flow.

- [ ] **Step 1: Add stable test IDs**

Ensure these exist (add them if the earlier tasks omitted them):

| Screen | testID |
|---|---|
| onboarding intro | `onboarding-begin` |
| goal | `goal-strength` |
| continue button (all steps) | `onboarding-continue` |
| experience | `experience-beginner` |
| equipment | `equipment-bodyweight` |
| schedule | `schedule-3-days` |
| limitations | `limitations-none` |
| first session | `finish-calibration` |
| Hub main quest | `hub-main-quest` |
| Hub begin | `begin-quest` |
| session log | `log-set` |
| session finish | `finish-session` |
| recap title | `recap-title` |
| recap return | `recap-return` |

- [ ] **Step 2: Write the Maestro flow**

`.maestro/onboarding-session.yaml`:

```yaml
appId: com.hunterprotocol.app
---
- launchApp:
    clearState: true
- tapOn:
    id: onboarding-begin
- tapOn:
    id: goal-strength
- tapOn:
    id: onboarding-continue
- tapOn:
    id: experience-beginner
- tapOn:
    id: onboarding-continue
- tapOn:
    id: equipment-bodyweight
- tapOn:
    id: onboarding-continue
- tapOn:
    id: schedule-3-days
- tapOn:
    id: onboarding-continue
- tapOn:
    id: limitations-none
- tapOn:
    id: finish-calibration
- assertVisible:
    id: hub-main-quest
- tapOn:
    id: begin-quest
- assertVisible: "SET 1"
- tapOn:
    id: log-set
- tapOn:
    id: finish-session
- assertVisible:
    id: recap-title
- tapOn:
    id: recap-return
- assertVisible:
    id: hub-main-quest
```

- [ ] **Step 3: Run the manual acceptance checklist**

On a debug build (`npx expo run:android`):

- Fresh install → onboarding → first program → Hub.
- Bodyweight profile: no barbell, cable or pull-up bar movement appears in the session.
- Log one set, force-stop the app, relaunch → the active session is offered and the set is still there.
- Complete the session → recap shows 40 Merit for a 10-rep set plus the session bonus; no false level-up.
- Journal shows the completed session; Status shows Clearance 1 and Tier I.
- Toggle units to lb, log a set at 100 lb, return to kg → the stored load is 45.36 kg and the display round-trips.
- Set `preferredDays` to a day other than today → Hub shows rest and still offers **Train anyway**.
- Enter 0 reps or a negative load → the set is rejected with a visible message, not a crash.

- [ ] **Step 4: Test the interrupted-session path**

With the Maestro flow paused mid-session, run:

```bash
maestro test .maestro/onboarding-session.yaml
```

Then manually `adb shell am force-stop com.hunterprotocol.app`, relaunch, and confirm the Hub offers **Resume** and the logged set is present. No duplicate Merit after completing.

- [ ] **Step 5: Verify the build and tests**

```bash
npm run check
npm test
npx expo run:android
```

Expected: check and tests pass; the app installs and the flow completes.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "test: add end-to-end acceptance flow for onboarding and session"
```

---

## Self-Review

**Spec coverage (M0–M2):**

| Spec section | Task |
|---|---|
| §4 stack, constraints | 1 |
| §5.6 look and feel | 2 |
| §5.8 data model | 3 |
| §5.3 exercise selection and program templates | 4 |
| §5.2 onboarding | 5 |
| §5.3 calendar/lifecycle (week 0 materialisation) | 6 |
| §5.5 Merit, stats, tiers | 7, 9, 10 |
| §5.3 session logging, rest, resume | 8 |
| §5.1 core loop, Hub | 9 |
| §5.7 recap, journal, status, settings | 10 |
| §5.10 privacy/no-network | 1 |
| §7 M0–M2 milestones | all |

**Out of scope for this plan (M3–M5):** Side Quests, streaks and shields, rank exams, achievements, encrypted export/import, F-Droid metadata, per-exercise art, iOS, notifications.

**Type consistency:** `Db` is the query parameter everywhere; `ProfileInput` is the onboarding contract; `ProgramTemplate`/`TemplateDay` flow from `constants/programs.ts` through `materializeWeek` into `program_days`; `LogSetInput` and `CompleteSessionResult` are the only session contracts; `HubState` is the only Hub branch. `loadKg` is canonical everywhere; `unit` is only a display preference captured with the set.

**Review Focus coverage:**
1. Interrupted session — Task 8 duplicate test + Task 11 Step 4.
2. Bodyweight-only — Task 4 substitution tests + Task 6 program test.
3. Unit round-trip — Task 2 unit tests + Task 11 Step 3.
4. Invalid input — Task 7 validation tests + Task 8 `logSet` rejection test.
5. Rest/missed day — Task 9 `hubState` rest tests.

**Known follow-ups after this slice:** the `settings` table is created but unused (units live on `profile`); `src/updateCheck.ts` is a stub; `schema_version` records version 1 but the runner always applies idempotent statements; the app uses system fonts until a licensed font is chosen. These are deliberate and do not block the MVP.



