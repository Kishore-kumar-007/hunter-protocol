# Hunter Protocol

A free, open-source, offline-first fitness RPG for Android. Your workouts are Main
Quests, your consistency is a Clearance level, and every number in the game is a
receipt for real training.

**Status:** early MVP. Onboarding generates the first training week, and completing
a week unlocks the next. The Hub offers three optional Side Quests daily alongside
the Main Quest. Session logging, Merit, Clearance, and the Journal are available.
Streaks, rank exams, and export/import are planned.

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

## Acceptance flow

The end-to-end path (fresh install → onboarding → first program → Hub → one set →
recap → Hub) lives in `.maestro/onboarding-session.yaml`. It needs a debug build
installed on an emulator or device and [Maestro](https://maestro.mobile.dev):

```bash
npx expo run:android
maestro test .maestro/onboarding-session.yaml
```

Manual checks worth repeating after changes:

- Interrupted session: log a set, force-stop the app, relaunch, confirm **Resume**
  and no duplicate Merit.
- Bodyweight profile: no barbell, cable or pull-up bar movement appears.
- Units: log 100 lb, switch to kg, confirm 45.36 kg and a round-trip display.
- Invalid input: 0 reps or a negative load is rejected with a visible message.
- Rest day: a non-training weekday shows rest and still offers **Train anyway**.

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
