# Roadmap

## Agreed build order

- [ ] **First end-to-end slice.** Open Calendar → race detail → circuit map for a completed 2026 Grand Prix. Verify the providers, season-and-round URL, classification, and reusable SVG component.
- [ ] **Full tracker.** Add the complete season calendar, Home, Drivers, Constructors, and historical navigation. Verify an active weekend, results publishing, and season rollover.
- [ ] **Race analysis.** Add the two-driver comparison, tyre stints, pit stops, and supported race-control events. Test a pre-2023 race and missing or ambiguous OpenF1 coverage.
- [ ] **AI publishing.** Automatically publish new debriefs, then backfill eligible historical races in bounded batches. Verify evidence links, failures, and restart recovery.
- [ ] **Portfolio demo.** Check the desktop and mobile flows. Document local setup and deployment once the app is runnable.

## Future ideas

These can be designed after the core tracker works.

- **Historical lap replay.** Use available OpenF1 location samples to compare two drivers. A debrief highlight could seek to the relevant stop, flag, or Safety Car moment when the event and timing data can be aligned. OpenF1 positions are approximate. Keep the illustrative circuit animation available for races that lack usable position data. [OpenF1 location data](https://openf1.org/docs/#location)
- **Championship trends.** Add points progression by round, head-to-head driver comparisons, and driver contributions to team points.
- **More weekend detail.** Add qualifying and sprint results when their data and screen designs are ready.

## Decisions to record as we build

- Select the completed 2026 race for the first end-to-end example.
- Decide the exact order of the AI debrief and classification on mobile using the first race detail build.
- Choose the deployment target and document the persistent database location, configuration, and recovery steps.
- For each new feature, record its purpose, screen or API entry point, data source, missing-data behavior, and acceptance checks. Link its spec from the README.
