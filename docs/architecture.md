# Architecture

## Application structure

Build a modular monolith. A React and TypeScript frontend reads a resource-oriented REST API from a Node.js and Express backend. SQLite persists race facts, worker progress, and published debriefs. The backend also runs a scheduled worker. The first deployment can serve the built frontend and the API from one Node service with persistent storage.

- **Seasons** owns the calendar, race-weekend status, and driver and constructor standings.
- **Races** owns the published classification, circuit layout, timing and strategy datasets, and evidence derived from race facts.
- **Debriefs** owns eligibility, generation, validation, publication, and archive backfill.
- **Provider adapters** translate Jolpica and OpenF1 responses into app data and keep provider-specific identifiers inside the backend. An OpenAI adapter handles debrief generation.

A route or scheduled job calls the relevant feature service. Provider failures and rate limits stay at that boundary. The race module normalizes facts for both the public race page and the worker. The worker passes a compact evidence set to OpenAI and stores the validated debrief in SQLite. The public REST API reads that stored debrief.

## REST resources

| Method and path | Resource |
| --- | --- |
| `GET /api/v1/seasons` | Available seasons and the default season |
| `GET /api/v1/seasons/:year/races` | Calendar, session times, and race status |
| `GET /api/v1/seasons/:year/standings` | Driver and constructor standings |
| `GET /api/v1/races/:year/:round` | Race detail, classification, and available analysis |
| `GET /api/v1/races/:year/:round/sessions/:sessionId/results` | Published practice, qualifying, or sprint results and timing availability |
| `GET /api/v1/races/:year/:round/debrief` | Published recap or its availability |

Use season and round for shareable race URLs. Keep OpenF1 session keys and circuit asset IDs as provider-specific identifiers. When a dataset is unavailable, expose that separately from the valid race and its results.

## Source layout

The npm workspaces contain the starter apps and track the feature and infrastructure folders. Add implementations as each milestone is built.

```text
apps/
  web/src/
    features/
      seasons/         Home, Calendar, Drivers, Constructors
      races/           Race detail, timing, and strategy
      debriefs/        Published recap and evidence links
    components/        Shared UI such as CircuitMap
  api/src/
    features/
      seasons/
      races/
      debriefs/
    providers/         Jolpica, OpenF1, and OpenAI adapters
    storage/           SQLite access and migrations
    worker/            Current-season checks and archive backfill
docs/
  features/
```

Tailwind CSS owns layout, typography, component states, and design tokens. React owns circuit selection and playback controls. Anime.js advances the shared playhead used by the map, trails, and scrubber. Keep per-frame drawing inside the map and reuse the same circuit component for the Home preview, Calendar thumbnail, and race page.

## Verification

During development, exercise the API and worker with representative provider fixtures. Before claiming live coverage, confirm real provider responses for the 2026 calendar and standings, a completed 2026 race, and a pre-2023 race. Record the actual setup and deployment steps here when the app is runnable.

[React](https://react.dev/) · [Tailwind CSS theme variables](https://tailwindcss.com/docs/theme) · [Anime.js motion paths](https://animejs.com/documentation/svg/createmotionpath/)
