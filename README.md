# Formula 1 Tracker

Formula 1 Tracker is a full-season dashboard for following race weekends, checking championship standings, and understanding what happened after a Grand Prix. It revamps the original coursework tracker as a standalone full-stack portfolio project.

Home opens to the current season. Fans can check the next session, the latest result, and the championship leaders without opening multiple pages. The Calendar is the entry point for any Grand Prix. Completed races get results, as much analysis as the available data supports, and a published AI debrief when eligible. The 2026 season and older seasons remain browsable.

## Project status

The app is in planning and design. These documents describe the agreed direction and the acceptance checks for implementation. The starting milestone is opening a completed 2026 Grand Prix from the Calendar and seeing its results and circuit map.

## Documentation

| Read | What it covers |
| --- | --- |
| [Architecture](docs/architecture.md) | React, the Express REST API, SQLite, provider boundaries, and the proposed code layout |
| [Season tracker](docs/features/season-tracker.md) | Home, Calendar, Drivers, Constructors, and race-weekend updates |
| [Race detail and circuit maps](docs/features/race-detail.md) | Results, historical data coverage, strategy views, and the animated SVG circuit design |
| [AI race debriefs](docs/features/ai-debriefs.md) | Evidence, automatic publishing, and historical backfill |
| [Roadmap](docs/roadmap.md) | Build order, future ideas, and decisions to record as the project grows |

Future feature proposals belong in the roadmap. Once a feature is ready to build, give it a short spec under `docs/features/` and link it here.
