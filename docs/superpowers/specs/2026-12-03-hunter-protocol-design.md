# Hunter Protocol — Design

Status: **draft for approval**
Date: 2026-12-03
Working title: **Hunter Protocol** (renaming later is trivial)
Repo: `hunter-protocol/`

---

## 1. Intent

Build a free, open-source, offline-first Android fitness app that makes consistent training
feel like progressing through a System.

The user opens the app and is greeted by the System, which offers two doors: a **Main Quest**
(the structured workout that actually trains you) and **Side Quests** (optional daily extras
that keep the streak alive). Everything the game shows — levels, tiers, stats, ranks — is a
receipt for real training, never a purchase or a fake number.

### Why this exists

Arise (the app we reverse-engineered) is a well-built fitness RPG, but its game layer is a toll
booth: one `pro` entitlement gates the entire main app, paywalls are remote-controlled, and the
only feature gating is "can you enter". Bati proves the opposite model works: MIT-licensed,
local-first, no account, and its village can only be built by real work.

The gap is a **System-flavoured app that is genuinely a good training program**, free and
private, with a game layer that reacts to your data instead of selling you access.

### Why now

The reference implementations are mature enough to learn from (Bati's schema, Expo setup and
local-first discipline; Arise's funnel as a cautionary tale), and the tooling (Expo 57,
Drizzle, SQLite) makes a solo-buildable app realistic.

---

## 2. Users

**Primary:** a solo trainee, 16+, training at home or in a gym, who wants structure and
motivation but not a social feed. They have tried a tracker or a PDF program and lost the
thread.

**Secondary:** a returning lifter who wants visible progression without maintaining a
spreadsheet.

**Explicitly not the user:** someone looking for a coach, medical advice, nutrition plans, or a
competitive leaderboard.

---

## 3. Goals, non-goals, anti-goals

### Goals

1. One tap from launch to today's session.
2. Real programming: goal-based templates, double progression, RPE, rest, auto-deload.
3. A System that feels alive: it reacts to logged work, streaks, fatigue and rank exams.
4. Work fully offline. Training must never require a network.
5. Both home/minimal-equipment and full-gym training from day one.
6. Data is portable: export/import a single file the user owns.
7. Shippable on Android via GitHub Releases and, later, F-Droid.

### Non-goals (v1)

- No social feed, leaderboards, friends, or sharing.
- No accounts, cloud sync, or backend of our own.
- No ads, analytics, tracking, or subscriptions.
- No nutrition or calorie tracking.
- No GPS/outdoor expeditions (a later expansion).
- No iOS release (code stays cross-platform where cheap).
- No AI-generated coaching.
- No wearable integration.

### Anti-goals (the build has failed even if it runs)

- The game layer gets between the user and their next set.
- Any stat, rank or reward can be bought, skipped, or earned by waiting.
- A paywall, trial, or dark pattern appears anywhere.
- Missing a day produces guilt or punishment.
- The app is unusable without a connection.
- The UI copies Solo Leveling's specific trade dress, names, or art.

---

## 4. Constraints and decisions

| Decision | Choice | Reason |
|---|---|---|
| Platform | Android-first | Matches the reference and the user's context; one Expo codebase |
| Stack | Expo 57, React Native 0.86, TypeScript strict | Same as Bati; proven for this app shape |
| Storage | SQLite + Drizzle | Local-first, typed schema, migrations |
| State | Zustand | Small, fits session/settings state |
| Backend | None | Privacy and simplicity are product features |
| Training scope | Home **and** gym | User decision; equipment-aware exercise selection |
| Network | Only an optional update check | Lint-enforced, off by default |
| Language | English only in v1 | Keeps scope small; i18n-ready strings |
| Code licence | GPL-3.0-or-later | Keeps the app free; F-Droid compatible |
| Art licence | CC BY-SA 4.0, original art only | Share-alike matches the FOSS intent |
| Working name | Hunter Protocol | Descriptive, original, easy to rename |

**Originality rule.** "System", "Hunter", "quest" and "rank" are generic genre vocabulary and
are fine. We do **not** use Solo Leveling character names, "Shadow Monarch", "Rulers", the
specific blue status-window design, or any copied art. The visual identity is our own
(see §5.5).

---

## 5. The design

### 5.1 Core loop

```
Launch
  └─ System boot (skippable, ~1s)
      └─ Hub
          ├─ Main Quest  → session → log sets → recap → Merit + stat gain
          └─ Side Quests → 3 daily contracts → small Merit + streak
```

The Hub is the only home screen. It always answers: *what do I do today, and how long will it
take?*

### 5.2 First run

1. **System boot** — a short, skippable boot sequence establishes the voice.
2. **Onboarding** (5 steps, all resumable):
   - Goal: strength / muscle / endurance / general fitness.
   - Experience: beginner / intermediate / advanced.
   - Equipment: bodyweight / bands / dumbbells / full gym (multi-select).
   - Schedule: days per week (2–6), preferred weekdays, and session length (20 / 40 / 60 min).
   - Limitations: optional exercise exclusions (knees, shoulders, back, none).
3. **Program generation** — pick a template that fits goal + equipment + days, show the first
   week, let the user swap exercises.
4. **First Main Quest** — start immediately or schedule for tomorrow.

### 5.3 Main Quest — the training engine

**Program templates** (v1):

| Template | Days | Best for |
|---|---|---|
| Full Body Foundation | 2–3 | beginners, home or gym |
| Upper / Lower | 4 | intermediate, gym |
| Push / Pull / Legs | 3–6 | intermediate–advanced, gym |
| Home Full Body | 3 | bodyweight + dumbbells |
| Minimalist Strength | 2–3 | short sessions, full gym |

Each template is a set of weeks; each day has a focus, an ordered exercise list, target sets,
rep ranges, RPE and rest.

**Exercise selection** is equipment-aware. Every exercise carries `equipment`, `pattern`,
`primary_muscles`, `cues`, `substitutions`. If the user lacks a barbell, the generator swaps in
the nearest available pattern (e.g. bench press → floor press → push-up progression).

**Progression** is double progression:

- Hit the top of the rep range at the target RPE → increase load (gym) or move to a harder
  variation (home) next time.
- Stay in range → add reps.
- Miss the bottom of the range twice → hold or reduce.
- Auto-deload after 4–6 weeks, or earlier on two consecutive "fatigue" signals (RPE drift,
  missed reps, self-reported low energy).

**Session screen** shows one exercise at a time: set counter, target reps/RPE, weight or
variation, a rest timer, and a single **Log Set** button. Warm-up sets are generated. A plate
calculator is available in gym mode. Sessions are resumable if the app is killed.

**Safety:** form cues per exercise, stop conditions, a deload prompt, and no medical claims.
Onboarding limitations exclude movements rather than diagnose.

**Calendar and lifecycle.** The program is sequence-driven with an optional weekday schedule.
The Hub always shows the next incomplete session; if today is a scheduled training day it shows
that session, and on a rest day it shows Recovery with the next session while still allowing the
user to train. A missed day does not skip the session — it stays next. A week advances when all
its sessions are complete, or when the user explicitly moves on. Only the current week is
materialised; the next week is generated lazily from the template, so templates can loop with
progression. Changing goal, equipment or days prompts to regenerate from the next week; a deload
modifies the next week rather than inserting one.

### 5.4 Side Quests

Three contracts per day, drawn from pools and weighted to the user's gaps:

- **Movement:** a timed walk, a short run, a stair interval.
- **Mobility:** a 5-minute flow, a stretch hold.
- **Core:** plank, dead-bug, hollow hold.
- **Recovery:** sleep check-in, hydration, a rest-day prompt.
- **Challenge:** an extra set, an AMRAP, a "no-skip" bonus.

Contracts are optional. Completing them grants small Merit and protects the streak; missing
them costs nothing. One **streak shield** can be earned per week and spent automatically on a
missed day — a kindness mechanic, not a punishment.

**Streak and shields.** A day counts as active when the user logs at least one set or completes
at least one contract. Rest days are neutral: they neither extend nor break a streak. A shield is
earned once per rolling 7 days with at least 3 active days, banked to a maximum of 1, and spent
automatically and silently on a missed *scheduled* day; the System reports it afterwards. There
is no other penalty for a missed day.

**Measurement.** v1 has no step sensor, Health Connect, GPS or wearable integration. Movement
contracts are timed with a start/stop timer, and any contract can be marked complete manually
after a confirmation. This keeps the privacy story clean and avoids a native permission.

### 5.5 Progression, stats and the System

**Merit** is XP. It comes from logged sets, completed sessions, contracts and rank exams.
Volume is normalised so ego-lifting does not farm Merit.

**Clearance** is the level. **Tier** is the rank.

| Tier | Name | Gate |
|---|---|---|
| I | Initiate | start |
| II | Aspirant | Clearance 5 |
| III | Adept | Clearance 12 + exam |
| IV | Veteran | Clearance 22 + exam |
| V | Elite | Clearance 35 + exam |
| VI | Master | Clearance 50 + exam |
| VII | Apex | Clearance 70 + exam |

**Rank exams** are benchmark sessions that must be passed to advance a tier. They are optional
and never block normal training; failing costs nothing but the attempt. Each tier has a small
library of eligible benchmarks with equipment variants, and the user picks one:

| Tier | Gym benchmark (pick one) | Home benchmark (pick one) |
|---|---|---|
| III | 2-min push-up AMRAP · 60s plank | 2-min push-up AMRAP · 60s plank |
| IV | 5RM bench · 5RM squat · 1 km row | 3× max push-up · 90s plank · 1 km run |
| V | 3RM squat · 1.5× bodyweight deadlift | 5× max pull-up · 2 km run |
| VI | 1RM bench + squat + deadlift total | 100 push-ups total · 5 km run |
| VII | any Tier VI lift at +10% · 2 km row | 200 push-ups total · 10 km run |

The app records the attempt, the result and the date in `rank_exam_attempts`. Passing means
meeting the benchmark's threshold or beating the previous attempt; the System never prescribes a
maximal lift without prior training history in that movement. Thresholds are seed data the
builder can tune.

**Effort capture.** Every set has an optional RPE chip (the target is shown); a session opens
with a one-tap energy check-in (1–5). Double progression uses the target RPE plus completed reps.
Fatigue detection uses missed reps, low energy, and RPE drift when it was recorded. RPE is never
mandatory.

**Four stats**, all derived from logged work, never allocated by hand:

- **Strength** — resistance volume and intensity.
- **Endurance** — reps, time under load, cardio contracts.
- **Mobility** — mobility contracts and full-range work.
- **Discipline** — streaks, completed sessions, contracts.

**System events** are rule-based, not random noise:

- "Fatigue signal detected. Deload recommended."
- "New directive unlocked: Upper / Lower."
- "Personal record: Bench Press 80 kg."
- "Streak shield earned."

**Voice:** terse, second person, capitalised keywords. Examples: `CLEARANCE INCREASED`,
`DIRECTIVE UPDATED`, `FATIGUE SIGNAL DETECTED`, `RECORD LOGGED`.

### 5.6 Look and feel

Original identity, not a copy of the blue status window:

- Near-black charcoal base, **amber/copper** primary accent, pale cyan only for data.
- Angular panels with thin borders, faint scanlines, monospace headings, humanist sans body.
- A short boot sequence, System message cards, a full-screen level-up, and a rank-up ceremony.
- Motion is restrained: a pulse on log, a sweep on level-up, no confetti.

**Hub sketch**

```
┌─────────────────────────────────────┐
│  PROTOCOL // 06:40                  │
│                                     │
│  Welcome back, Hunter.              │
│  Clearance 07 · Tier II — Aspirant  │
│  Streak 12 days                     │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ MAIN QUEST                    │  │
│  │ Upper Body — Push             │  │
│  │ 42 min · 6 exercises          │  │
│  │ [ BEGIN ]                     │  │
│  └───────────────────────────────┘  │
│                                     │
│  SIDE QUESTS            2 of 3      │
│  ▸ 20-min walk          [ START ]   │
│  ▸ 5-min shoulder flow  [ DONE ]    │
│  ▸ 60s plank            [ START ]   │
│                                     │
│  [ JOURNAL ]        [ STATUS ]      │
└─────────────────────────────────────┘
```

**Session sketch**

```
UPPER BODY — PUSH                  SET 2/4
─────────────────────────────────────────
BENCH PRESS                    60 kg
Target 6–8 reps · RPE 8

   [ − ]   8 reps   [ + ]
   [ − ]  60.0 kg   [ + ]

        [ LOG SET ]

Rest 90s · Next: Incline DB Press
```

### 5.7 Screens (Expo Router)

```
app/
  _layout.tsx                 DB init, migrations, theme, fonts
  (tabs)/
    _layout.tsx               Home · Journal · Status · Settings
    index.tsx                 Hub
    journal/
      index.tsx               history
      [id].tsx                session detail
      records.tsx             personal records
      balance.tsx             muscle balance
    status.tsx                clearance, tier, stats, achievements
  onboarding/
    index.tsx                 intro
    goal.tsx
    experience.tsx
    equipment.tsx
    schedule.tsx
    limitations.tsx
    first-session.tsx
  session/[id].tsx            active session
  contracts.tsx               side quests
  rank-exam.tsx
  recap.tsx                   post-session summary
  settings.tsx                units, export/import, update check, about
  credits.tsx
```

### 5.8 Data model (SQLite + Drizzle)

| Table | Purpose |
|---|---|
| `profile` | goal, experience, equipment, days/week, preferred weekdays, session length, units, limitations |
| `programs` | template id, name, weeks, days/week, active flag |
| `program_days` | program, week, day, focus |
| `program_exercises` | day, exercise, order, sets, rep range, RPE, rest |
| `exercises` | name, pattern, primary muscles, equipment, cues, image, substitutions |
| `sessions` | program day, started/completed, status, notes, session RPE, energy check-in |
| `sets` | session, exercise, index, reps, load, unit, RPE, completed |
| `contracts` | date, type, target, progress, completed, merit |
| `contract_draws` | date, seed, contract ids (deterministic regeneration) |
| `merit_events` | source, amount, timestamp, metadata |
| `stat_cache` | strength, endurance, mobility, discipline, updated_at |
| `streak_state` | current, longest, shields, last active date |
| `tier_state` | tier, exam status, completed_at |
| `rank_exam_attempts` | tier, benchmark, result, passed, date |
| `achievements` | id, unlocked_at |
| `settings` | key/value |
| `export_meta` | last export, schema version |

Stats are derived from `merit_events` and `sets`; `stat_cache` exists only for fast reads and
can be rebuilt. Migrations are versioned and run at startup.

### 5.9 Architecture and repo layout

```
app/            screens (Expo Router)
components/     UI, grouped by feature
db/             schema, migrations, domain queries (source of truth for rules)
stores/         Zustand: session, profile, settings
constants/      design tokens, program templates, exercise seed, tiers
lib/            pure functions: merit, progression, 1rm, dates, streaks
modules/        native only if needed (notifications)
docs/           product, design, architecture
```

Rules:

- Pure logic lives in `lib/` and is unit-tested.
- Game rules live in `db/`, not in screens.
- Screens compose; they do not compute progression or Merit.
- A lint rule rejects `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` and `sendBeacon`
  outside `src/updateCheck.ts`. There is no other network destination.
- Jest covers logic and queries; Maestro covers onboarding, a session, and a contract.

### 5.10 Privacy and data

- No account, no server, no analytics, no ads.
- The only optional network call is a daily GitHub release check, off by default.
- v1 export is a plain JSON file (schema-versioned). Import shows a preview and asks merge
  or replace; it never overwrites silently. Passphrase encryption (AES-256-GCM) is a v1.1
  addition, not v1.
- Uninstalling removes the data; the export is the backup.

### 5.11 Licensing

- Code: **GPL-3.0-or-later**.
- Original art and copy: **CC BY-SA 4.0**.
- Exercise names and generic movement patterns are not copyrightable; cues and images are
  written/generated for this project.
- v1 ships a small original icon set and written cues; per-exercise illustrations are a v2 art
  track, so no exercise depends on an image to be usable.
- A `CREDITS.md` records any third-party inspiration that is not copied.

---

## 6. Approaches considered

| Approach | What it is | Trade-off | Verdict |
|---|---|---|---|
| **Protocol Daily + reactive layer** | Training-first local app, Main Quest + Side Quests, rules-based System events and rank exams | Smallest content burden, genuinely useful, matches the opening line | **Picked** |
| Rift Campaign | Authored chapters, rifts, story, boss sessions | Most immersive, but a content treadmill and story can block training | Rejected for v1 |
| Hunter Sandbox | No story; a rules engine generates everything | Replayable, but procgen quests can be nonsense or unsafe | Folded in as the reactive layer only |
| Fork Bati | Start from the MIT codebase | Fast, but inherits the village identity and CC BY-SA art; fights its design | Rejected |
| Fork-then-replace | Start from Bati, replace the game layer | Pragmatic, but the art licence still forces regeneration | Rejected |

---

## 7. Milestones

| Milestone | Deliverable |
|---|---|
| **M0 — Skeleton** | Repo, CI, theme, DB schema, exercise seed, network lint rule |
| **M1 — Onboarding + Hub** | Profile, program generation, Hub with Main Quest and Side Quests |
| **M2 — Session** | Logging, rest timer, resume, Merit, level-up |
| **M3 — System** | Side Quests, streaks, shields, rank exams, events |
| **M4 — History** | Journal, records, balance, status, export/import |
| **M5 — Ship** | Polish, accessibility, Maestro flows, GitHub Release, F-Droid metadata |

---

## 8. Left to the builder

These are deliberately not fixed here; a good builder can settle them without changing what
gets built:

- The exact exercise list, cues and substitution map.
- The precise XP curve and per-set Merit weights.
- Program template details beyond the five above.
- Art generation prompts and the final icon set.
- Accessibility specifics (dynamic type, contrast, screen-reader labels).
- Notification wording and scheduling.
- The final app name and package id.
- Whether to add a home-screen widget after v1.

---

## 9. Calls I made (check these while reading)

1. **Android-first, Expo, SQLite/Drizzle, Zustand** — same proven stack as Bati.
2. **No backend at all** — privacy is a feature and it halves the build.
3. **Both home and gym in v1** — your decision; implemented via equipment-aware selection.
4. **GPL-3.0 for code, CC BY-SA 4.0 for art** — keeps it free and F-Droid friendly.
5. **English only in v1** — strings externalised so translation is additive.
6. **No GPS in v1** — outdoor expeditions are the obvious v2 expansion.
7. **Tier names instead of E–S** — keeps the System feel without copying Solo Leveling.
8. **Amber/copper accent instead of blue** — original identity, same genre language.

---

## 10. Builder-check resolutions (calls, not requirements)

A fresh reviewer read this document and raised ten gaps. Each is resolved below; correct any
that don't match what you want.

1. **Calendar model — sequence-driven with an optional weekday schedule.** The Hub shows the next
   incomplete session. On a scheduled day it shows that session; on a rest day it shows Recovery
   plus the next session, and still allows training. A missed day does not skip the session. A
   week advances when its sessions are complete or the user explicitly moves on. Only the current
   week is materialised; the next is generated lazily.
2. **Streak — active day = at least one logged set or one completed contract.** Rest days are
   neutral. A shield is earned once per rolling 7 days with at least 3 active days, banked to a
   maximum of 1, and spent automatically and silently on a missed scheduled day; the System
   reports it afterwards. No other penalty.
3. **Movement contracts — timed or manual.** No step sensor, Health Connect, GPS or wearable in
   v1. A walk is a start/stop timer; any contract can be completed manually after confirmation.
4. **Rank exams — a benchmark library with equipment variants.** The user picks one eligible
   benchmark per tier (table in §5.5); attempts, results and dates are stored in
   `rank_exam_attempts`; thresholds are seed data. No maximal lift is prescribed without prior
   training history in that movement.
5. **Effort — optional per-set RPE plus a session energy check-in (1–5).** Double progression uses
   the target RPE and completed reps. Fatigue detection uses missed reps, low energy, and RPE
   drift when recorded. RPE is never mandatory.
6. **Program lifecycle — lazy weeks, looping templates.** Changing goal, equipment or days
   regenerates from the next week; a deload modifies the next week rather than inserting one.
7. **Export — plain JSON in v1.** Import shows a preview and asks merge or replace. Passphrase
   encryption is v1.1.
8. **Achievements — a fixed v1 set of about 24, data-driven.** Categories: firsts, streaks,
   volume, personal records, tier milestones. Status shows unlocked and locked with progress.
9. **Contract generation — deterministic.** Seed = local date + profile id; three draws per day,
   weighted toward the lowest stat. Day boundary is local midnight with a 04:00 grace period;
   timezone changes use the local date; missed days are not back-filled.
10. **Art — icon set and written cues in v1.** Per-exercise illustrations are a v2 track, so no
    exercise depends on an image to be usable.
