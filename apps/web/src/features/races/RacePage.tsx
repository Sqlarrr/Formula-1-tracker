import { Link, useParams } from "react-router";
import { CircuitMap } from "../../components/CircuitMap";
import { RequestError } from "../../components/RequestError";
import { formatRaceDate, type RaceDetail } from "../../lib/race-api";
import { useApiResource } from "../../lib/use-api-resource";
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
  const schedule = race.sessions.length > 1 && <WeekendSchedule sessions={race.sessions} />;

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

      {results.length === 0 && schedule}
      <section className="mt-10" aria-labelledby="classification-title">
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
                  <th scope="col" className="px-3 py-3 text-right sm:px-5">Pts</th>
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
                    <td className="px-3 py-3 text-right font-semibold sm:px-5">{entry.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {results.length > 0 && schedule}
    </>
  );
}
