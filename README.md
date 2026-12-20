# Formula 1 Tracker

Formula 1 Tracker gives fans one place to browse Grand Prix calendars, check when each session starts, and look up results from a race weekend. I started the tracker as a college coursework project and rebuilt it as a full-stack TypeScript app for my portfolio.

## What you can do

- Browse the current published season, the 2026 calendar, and older seasons available from Jolpica.
- Open a Grand Prix to see its circuit, weekend schedule in UTC, and race classification. The classification shows finishing positions and gaps where the data supports them.
- Select a practice, qualifying, or sprint session to see its published results when OpenF1 has coverage. The app shows when results are pending or unavailable. OpenF1 session results are supported from 2023 onward.
- See the Circuit Gilles Villeneuve outline on the 2026 Canadian Grand Prix page.

## Run locally

Use Node.js 22.18 or later in the 22.x series, or Node.js 24 or later. The app needs an internet connection to load race data. Local development uses public data endpoints and requires no API keys.

```sh
git clone https://github.com/Sqlarrr/Formula-1-tracker.git
cd Formula-1-tracker
npm ci
```

Start the API and the web app in separate terminals from the repository root.

```sh
# Terminal 1
npm run dev:api

# Terminal 2
npm run dev:web
```

Open [the calendar](http://localhost:5173). Select **2026**, open the **Canadian Grand Prix**, and choose a session in the weekend schedule. Vite proxies `/api` requests to Express on port `3001`. Check [API health](http://localhost:5173/api/health) if the web app cannot load data.

```sh
npm run typecheck
npm run build
```

## How it works

The React frontend uses TypeScript, React Router, Vite, and Tailwind CSS. The Node.js and Express API combines data from [Jolpica F1](https://github.com/jolpica/jolpica-f1) for calendars and race classifications with [OpenF1](https://openf1.org/) for individual session results.

Race links use a season and round. The API matches Jolpica weekends to OpenF1 meetings by country and race date, then identifies the selected session within that meeting. If it cannot identify a unique match, the page marks the session results as unavailable.

| Read | What it covers |
| --- | --- |
| [Architecture](docs/architecture.md) | App structure and provider design |
| [Season tracker](docs/features/season-tracker.md) | Calendar and planned championship views |
| [Race details and circuit maps](docs/features/race-detail.md) | Race pages, data coverage, and map plans |
| [AI race debriefs](docs/features/ai-debriefs.md) | Proposed post-race analysis and publishing flow |
| [Roadmap](docs/roadmap.md) | Planned features and build order |

## Attribution

The Montréal circuit outline was created by Jules Roy for F1DB and is used under CC BY 4.0. I rotated and restyled it for the race page. [Original outline](https://github.com/f1db/f1db/blob/main/src/assets/circuits/black-outline/montreal-6.svg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
