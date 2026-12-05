# Formula 1 Tracker

Formula 1 Tracker is a full-season dashboard for following race weekends, checking championship standings, and understanding what happened after a Grand Prix. It revamps the original coursework tracker as a standalone full-stack portfolio project.

Home opens to the current season. Fans can check the next session, the latest result, and the championship leaders without opening multiple pages. The Calendar is the entry point for any Grand Prix. Completed races get results, as much analysis as the available data supports, and a published AI debrief when eligible. The 2026 season and older seasons remain browsable.

## Project status

The Calendar opens on the current published season and lets visitors browse previous seasons. Race pages show the weekend schedule where available and the published classification. The 2026 Canadian Grand Prix includes the first circuit map.

## Getting started

Use Node.js 22.18 or newer on the 22.x release line, or Node.js 24 and newer.

```sh
npm ci
```

Run each app in its own terminal from the repository root.

```sh
npm run dev:api
npm run dev:web
```

Open [the frontend](http://localhost:5173). Its development server proxies API requests to Express on port 3001. Use the [health endpoint](http://localhost:5173/api/health) to check the connection.

Run `npm run typecheck` or `npm run build` from the repository root to check both workspaces.

## Documentation

| Read | What it covers |
| --- | --- |
| [Architecture](docs/architecture.md) | React, the Express REST API, SQLite, provider boundaries, and the proposed code layout |
| [Season tracker](docs/features/season-tracker.md) | Home, Calendar, Drivers, Constructors, and race-weekend updates |
| [Race detail and circuit maps](docs/features/race-detail.md) | Results, historical data coverage, strategy views, and the animated SVG circuit design |
| [AI race debriefs](docs/features/ai-debriefs.md) | Evidence, automatic publishing, and historical backfill |
| [Roadmap](docs/roadmap.md) | Build order, future ideas, and decisions to record as the project grows |

Future feature proposals belong in the roadmap. Once a feature is ready to build, give it a short spec under `docs/features/` and link it here.
