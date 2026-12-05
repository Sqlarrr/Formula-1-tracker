# Working on Formula 1 Tracker

Start with the [README](README.md), then read the [architecture](docs/architecture.md), the [roadmap](docs/roadmap.md), and the relevant feature spec linked from the README. The specs describe intended behavior. Check the current code and tests before reporting a feature as implemented.

- Keep race navigation centered on season and round. The app covers the current season, the full 2026 calendar, and older races where data is available.
- Keep provider calls and credentials on the backend. Visitor requests read saved AI debriefs. The scheduled worker handles paid generation.
- Update the relevant feature spec when an agreed behavior changes. Record future ideas in the roadmap so they stay separate from implementation requirements.
- For commits and pushes made on Felipe's behalf, verify Felipe Mesa is both the Git author and committer and use his authenticated GitHub account, `Sqlarrr`, for pushes. If the identity or authenticated account cannot be verified, stop before committing or pushing.
