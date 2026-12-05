import { Link, useParams, useSearchParams } from "react-router";
import { CircuitMap } from "../../components/CircuitMap";
import { RequestError } from "../../components/RequestError";
import { formatGap, formatRaceDate, type RaceDetail, type RaceSession } from "../../lib/race-api";
import { useApiResource } from "../../lib/use-api-resource";
import { SessionResults } from "./SessionResults";
import { WeekendSchedule } from "./WeekendSchedule";

export function RacePage() {
  const { year = "", round = "" } = useParams();
  const { result, retry } = useApiResource<RaceDetail>(
    `/api/v1/races/${encodeURIComponent(year)}/${encodeURIComponent(round)}`,
  );

  return (
    <>
      <Link to={`/calendar/${encodeURIComponent(year)}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-coral hover:underline">
        ← Back to the calendar
      </Link>

      <div className="mt-5">
        {result.status === "loading" && <p role="status" className="text-muted">Loading race details…</p>}
        {result.status === "error" && <RequestError message={result.message} onRetry={retry} />}
        {result.status === "success" && <RaceOverview detail={result.data} />}
      </div>
    </>
  );
}

function RaceOverview({ detail: { race, results } }: { detail: RaceDetail }) {
  const [query, setQuery] = useSearchParams();
  const activeSession = race.sessions.find((session) => session.id === query.get("session"));
  const selected = activeSession ?? race.sessions.find((session) => session.id === "race");

  function selectSession(session: RaceSession) {
    const next = new URLSearchParams(query);
    if (session.id === "race") next.delete("session");
    else next.set("session", session.id);
    setQuery(next);
  }

  return (
    <>
      <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-10">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-sm font-semibold uppercase tracking-widest text-coral">
            {race.season} · Round {String(race.round).padStart(2, "0")}
          </p>
          <h1 className="mt-3 text-4xl font-black leading-none tracking-tight sm:text-6xl">{race.name}</h1>
          <p className="mt-4 font-semibold">{race.circuit.name}</p>
          <p className="mt-1 text-sm text-muted">{race.circuit.locality}, {race.circuit.country}</p>
          <p className="mt-5 text-sm text-muted">
            <time dateTime={race.date}>{formatRaceDate(race.date)}</time>
            {race.timeUtc && (
              <> · <time dateTime={`${race.date}T${race.timeUtc}`}>{race.timeUtc.slice(0, 5)} UTC</time></>
            )}
          </p>
        </div>
        <CircuitMap circuitId={race.circuit.id} circuitName={race.circuit.name} season={race.season} />
      </header>

      <div className={race.sessions.length > 1 ? "mt-10 grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]" : "mt-10"}>
        {race.sessions.length > 1 && selected && (
          <WeekendSchedule sessions={race.sessions} activeId={selected.id} onSelect={selectSession} />
        )}
        <div id="weekend-results" className="min-w-0" aria-live="polite">
          {selected && selected.id !== "race"
            ? <SessionResults year={race.season} round={race.round} session={selected} />
            : <RaceClassification results={results} />}
        </div>
      </div>
    </>
  );
}

function RaceClassification({ results }: { results: RaceDetail["results"] }) {
  return (
  <section aria-labelledby="classification-title">
    <h2 id="classification-title" className="text-2xl font-bold tracking-tight">Race classification</h2>
    {results.length === 0 ? (
      <p className="mt-4 rounded-xl border border-divider bg-panel p-5 text-muted">
        Results will appear once Jolpica publishes the classification.
      </p>
    ) : (
      <div className="mt-4 overflow-x-auto rounded-xl border border-divider">
        <table aria-labelledby="classification-title" className="w-full text-left text-sm tabular-nums">
          <thead className="bg-panel text-muted">
            <tr>
              <th scope="col" className="px-3 py-3 sm:px-5">Pos.</th>
              <th scope="col" className="px-3 py-3 sm:px-5">Driver</th>
              <th scope="col" className="hidden px-3 py-3 min-[450px]:table-cell sm:px-5">Grid</th>
              <th scope="col" className="hidden px-3 py-3 md:table-cell sm:px-5">Laps</th>
              <th scope="col" className="hidden px-3 py-3 md:table-cell sm:px-5">Status</th>
              <th scope="col" className="px-2 py-3 text-right text-xs sm:px-3">Leader gap</th>
              <th scope="col" className="px-2 py-3 text-right text-xs sm:px-3">Interval ahead</th>
              <th scope="col" className="px-2 py-3 text-right sm:px-3">Pts</th>
            </tr>
          </thead>
          <tbody>
            {results.map((entry) => (
              <tr key={entry.driverId} className="border-t border-divider">
                <td className="px-3 py-3 font-semibold text-coral sm:px-5">{entry.positionText}</td>
                <th scope="row" className="px-3 py-3 font-semibold sm:px-5">
                  {entry.driverName}
                  {entry.teamName && <span className="mt-0.5 block text-xs font-normal text-muted">{entry.teamName}</span>}
                  {entry.status && <span className="mt-0.5 block text-xs font-normal text-muted md:hidden">{entry.status}</span>}
                </th>
                <td className="hidden px-3 py-3 text-muted min-[450px]:table-cell sm:px-5">{entry.gridPosition ?? "—"}</td>
                <td className="hidden px-3 py-3 text-muted md:table-cell sm:px-5">{entry.lapsCompleted ?? "—"}</td>
                <td className="hidden px-3 py-3 text-muted md:table-cell sm:px-5">{entry.status ?? "—"}</td>
                <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-xs sm:px-3">{formatGap(entry.position === 1 ? null : entry.gapToLeader)}</td>
                <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-xs sm:px-3">{formatGap(entry.intervalAheadSeconds)}</td>
                <td className="px-2 py-3 text-right font-semibold sm:px-3">{entry.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>

  );
}
