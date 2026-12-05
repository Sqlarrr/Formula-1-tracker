import { formatRaceDate, type RaceSession } from "../../lib/race-api";

type Props = {
  sessions: RaceSession[];
  activeId: string;
  onSelect: (session: RaceSession) => void;
};

export function WeekendSchedule({ sessions, activeId, onSelect }: Props) {
  return (
    <section aria-labelledby="weekend-schedule-title">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="weekend-schedule-title" className="text-base font-bold">Weekend schedule</h2>
        <span className="text-xs text-muted">UTC</span>
      </div>
      <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
        {sessions.map((session) => (
          <li key={session.id}>
            <button
              type="button"
              aria-pressed={session.id === activeId}
              aria-controls="weekend-results"
              onClick={() => onSelect(session)}
              className="grid min-h-11 w-full gap-1 rounded-md border border-divider bg-panel px-3 py-2 text-left hover:border-coral aria-pressed:border-coral aria-pressed:text-coral"
            >
              <span className="text-sm font-semibold">{session.name}</span>
              <span className="text-xs text-muted">
                {formatRaceDate(session.date)}
                {session.timeUtc ? " · " + session.timeUtc.slice(0, 5) : ""}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
