import { Link, useParams } from "react-router";
import { RequestError } from "../../components/RequestError";
import { formatRaceDate, type SeasonCalendar } from "../../lib/race-api";
import { useApiResource } from "../../lib/use-api-resource";

export function CalendarPage() {
  const { year = "2026" } = useParams();
  const { result, retry } = useApiResource<SeasonCalendar>(`/api/v1/seasons/${encodeURIComponent(year)}/races`);

  return (
    <>
      <header className="border-l-4 border-coral pl-5 sm:pl-7">
        <p className="font-mono text-sm font-semibold uppercase tracking-widest text-coral">{year} season</p>
        <h1 className="mt-3 text-5xl font-black tracking-tight sm:text-7xl">Race calendar</h1>
      </header>

      <section aria-label="Season rounds" className="mt-9 sm:mt-12">
        {result.status === "loading" && <p role="status" className="text-muted">Loading the calendar…</p>}
        {result.status === "error" && <RequestError message={result.message} onRetry={retry} />}
        {result.status === "success" && (
          <>
            <p className="mb-4 font-mono text-sm text-muted">{result.data.races.length} rounds</p>
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {result.data.races.map((race) => (
                <li key={race.round} className="min-w-0">
                  <Link
                    to={`/races/${race.season}/${race.round}`}
                    className="flex h-full flex-col gap-3 rounded-xl border border-divider bg-panel p-5 hover:border-coral"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[0.72rem] text-muted">
                      <span className="font-semibold text-coral">ROUND {String(race.round).padStart(2, "0")}</span>
                      <time dateTime={race.date}>{formatRaceDate(race.date)}</time>
                    </div>
                    <div className="flex flex-1 items-start justify-between gap-3">
                      <h2 className="text-xl font-bold leading-tight tracking-tight">{race.name}</h2>
                      <span aria-hidden="true" className="shrink-0 text-coral">↗</span>
                    </div>
                    <p className="text-sm text-muted">{race.circuit.name}</p>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </>
  );
}
