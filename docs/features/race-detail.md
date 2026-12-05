# Race detail and circuit maps

## Race information

A race page opens from the Calendar or Home and has a shareable season-and-round URL. An upcoming Grand Prix shows its circuit and weekend schedule. A completed Grand Prix opens with the published classification and its AI debrief when available. Show starting position, finishing position, positions gained, finishing status, and points where recorded.

Use Jolpica for race metadata and classification. For years covered by OpenF1, try to match the race session by season, date, and venue. Only attach timing data if the match is unique. Missing or ambiguous data leaves the classification usable and the available sections clearly identified. OpenF1's free historical coverage starts in 2023 and becomes available after the live session window.

When the data is available, show a two-driver lap-time comparison, tyre stints, pit-stop markers, and a race-control timeline. Preserve gaps in lap data. Show any missing chart or unavailable event data explicitly. Older races can still support results-based debriefs.

[Jolpica race results](https://github.com/jolpica/jolpica-f1/blob/main/docs/endpoints/results.md) · [OpenF1 data reference](https://openf1.org/docs/) · [OpenF1 access](https://openf1.org/)

## Visual direction

Use an editorial motorsport style on Home, with a strong race title and a schedule that scans quickly. The race page pairs that visual identity with aligned timing figures and clear chart controls. The current sketch uses graphite, warm light type, a muted circuit outline, and distinct cyan and coral traces. Color identifies teams, tyre compounds, or selected traces where it carries information.

- Use the real SVG for the **layout in use for that race**. F1DB provides drawings by Jules Roy. Keep the attribution, and account for circuits that have changed configurations over time.
- Build a shared `CircuitMap` component. Use a still thumbnail in the Calendar, a short circuit preview on Home, and a playable map on race detail. On desktop the race title can sit beside the map. At narrow widths, stack them.
- Two colored trails and markers follow the SVG in the illustrative mode. Play, pause, and scrubbing share one playhead. Respect reduced-motion preferences and keep the circuit readable while still.

The design sketches used a 2025 Austria/Canada weekend example and circuit motion samples for Montréal, Silverstone, and Yas Marina. They explore the layout. The app should use the selected race and season.

[F1DB circuit SVGs](https://github.com/f1db/f1-circuits-svg) · [Anime.js motion paths](https://animejs.com/documentation/svg/createmotionpath/)

## Acceptance checks

- Open a completed 2026 race from the Calendar and compare its classification with the published result.
- Verify that a race with no matching OpenF1 session still shows its classification.
- Check the layout asset, attribution, mobile layout, and reduced-motion behavior. If a matching circuit asset is unavailable, show the known circuit details.
- On a race with timing data, change either driver and verify that the lap chart and tyre timeline update together.
