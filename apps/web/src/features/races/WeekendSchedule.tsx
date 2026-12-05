import { formatRaceDate, type RaceSession } from "../../lib/race-api";

export function WeekendSchedule({ sessions }: { sessions: RaceSession[] }) {
  return (
    <section className="mt-10" aria-labelledby="weekend-schedule-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="weekend-schedule-title" className="text-2xl font-bold tracking-tight">Weekend schedule</h2>
        <span className="text-sm text-muted">Times in UTC</span>
      </div>
      <ol className="mt-4 divide-y divide-divider rounded-xl border border-divider bg-panel">
        {sessions.map((session) => (
          <li key={session.name} className="grid gap-1 px-4 py-3 sm:grid-cols-[1fr_1fr_auto] sm:items-baseline sm:gap-4">
            <span className="font-semibold">{session.name}</span>
            <time dateTime={session.date} className="text-sm text-muted">{formatRaceDate(session.date)}</time>
            {session.timeUtc ? (
              <time dateTime={session.date + "T" + session.timeUtc} className="font-mono text-sm text-cream">
                {session.timeUtc.slice(0, 5)}
              </time>
            ) : <span className="text-sm text-muted">Time unavailable</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
