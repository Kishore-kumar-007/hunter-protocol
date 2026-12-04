# Hunter Protocol

A free, open-source, offline-first fitness RPG for Android. Your workouts are Main
Quests, your consistency is a Clearance level, and every number in the game is a
receipt for real training.

**Status:** early MVP. The first slice covers onboarding, program generation, the
Hub, session logging, Merit and Clearance. Side Quests, streaks, rank exams, and
export/import follow.

## What it is

- A real training program (home or gym) with double progression, RPE and rest.
- A System layer: Merit, Clearance, Tiers and rule-based messages.
- Local-first: SQLite on the device, no account, no backend, no analytics.
- One network destination, off by default: an update check (not yet implemented).

## Stack

Expo 58, React Native 0.88, TypeScript strict, Expo Router, SQLite + Drizzle,
Zustand, Jest, Biome.

## Run it

```bash
npm install
npm start          # Expo dev server
npm run android    # needs an Android emulator or device
```

## Check it

```bash
npm run check      # Biome + TypeScript + no-network gate
npm test           # Jest
```

## Layout

- `app/` — Expo Router screens
- `components/` — UI
- `constants/` — theme, exercise seed, program templates
- `db/` — schema, migrations, queries (source of truth for game rules)
- `lib/` — pure domain logic
- `stores/` — Zustand in-flight state
- `docs/superpowers/` — design and implementation plan

## Licence

Code: GPL-3.0-or-later. Original art and copy: CC BY-SA 4.0.
