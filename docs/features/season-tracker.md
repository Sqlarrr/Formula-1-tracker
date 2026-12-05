# Season tracker

## Purpose

Give fans a fast answer to what is coming up, who is ahead, and what happened in the last race. The main navigation is Home, Calendar, Drivers, and Constructors. A season picker controls each view. The default advances as a new season begins, while 2026 and earlier seasons stay selectable.

## Views

- **Home** shows the next Grand Prix or next scheduled session during a race weekend, a compact schedule, the latest podium, and previews of driver and constructor standings. Give the latest result a clear path to its race page and published debrief. A historical Home can feature the season champion once that detail is designed.
- **Calendar** lists every race in the selected season with its venue, date, sessions when provided, and status. A completed race can display its winner. Selecting a round opens its shareable race page. Use a compact static circuit thumbnail where a matching layout exists.
- **Drivers** shows rank, driver, team, points, wins, and gap to the championship leader.
- **Constructors** shows rank, team, points, wins, and gap to the championship leader.

## Race-weekend behavior

Jolpica supplies available seasons, schedules, classifications, and standings. Display the session time with a clear time zone. Use scheduled times for the weekend state and show that results are pending after a session until the provider publishes them. The tracker updates as data becomes available. In-race positions and gaps are outside the agreed first release.

If a provider is temporarily unavailable, keep cached season data visible where possible and make its freshness clear. Historical seasons should open their own schedule and standings.

[Jolpica API endpoints](https://github.com/jolpica/jolpica-f1/blob/main/docs/README.md) · [Formula 1's 2026 calendar](https://www.formula1.com/en/racing/2026)

## Acceptance checks

- Compare the 2026 calendar against Formula 1's published calendar and spot-check both standings tables.
- Test a weekend with a next session, a race awaiting results, and a race with a published result.
- Confirm selecting a historical season changes every main view and that the default advances at season rollover.
- Verify that the latest result and Calendar both open the right season-and-round URL.
