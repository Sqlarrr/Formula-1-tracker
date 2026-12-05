import { RequestError } from "../../components/RequestError";
import { formatGap, formatLap, type RaceSession, type WeekendSessionResults } from "../../lib/race-api";
import { useApiResource } from "../../lib/use-api-resource";

export function SessionResults({ year, round, session }: { year: number; round: number; session: RaceSession }) {
  const { result, retry } = useApiResource<WeekendSessionResults>(
    `/api/v1/races/${year}/${round}/sessions/${encodeURIComponent(session.id)}/results`,
  );
  const qualifying = ["qualifying", "sprint-qualifying", "sprint-shootout"].includes(session.id);
  const sprint = session.id === "sprint";
  const phases = session.id === "qualifying" ? ["Q1", "Q2", "Q3"] : ["SQ1", "SQ2", "SQ3"];

  const rows = result.status === "success" ? result.data.results : [];
  const fastest = rows.reduce<(typeof rows)[number] | null>((best, row) => {
    if (row.bestLapSeconds === null) return best;
    return best?.bestLapSeconds != null && best.bestLapSeconds <= row.bestLapSeconds ? best : row;
  }, null);

  return (
    <section aria-labelledby="session-results-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="session-results-title" className="text-2xl font-bold tracking-tight">{session.name} results</h2>
        {fastest && (
          <p className="text-sm text-muted">
            Fastest lap <strong className="font-mono text-track">{formatLap(fastest.bestLapSeconds)}</strong>
            {" · "}{fastest.driverName}
          </p>
        )}
      </div>
      <div className="mt-4">
        {result.status === "loading" && <p role="status" className="text-muted">Loading session results…</p>}
        {result.status === "error" && <RequestError message={result.message} onRetry={retry} />}
        {result.status === "success" && result.data.status !== "available" && (
          <p className="rounded-xl border border-divider bg-panel p-5 text-muted">
            {result.data.status === "pending" ? "Results will appear once session timing is published." : "Timing is unavailable for this session."}
          </p>
        )}
        {rows.length > 0 && (
          <div className="rounded-xl border border-divider">
            <table aria-labelledby="session-results-title" className="w-full text-left text-sm tabular-nums">
              <thead className="bg-panel text-xs text-muted">
                <tr>
                  <th scope="col" className="px-2 py-3 sm:px-4">Pos.</th>
                  <th scope="col" className="px-2 py-3 sm:px-4">Driver</th>
                  {qualifying && phases.map((phase) => (
                    <th key={phase} scope="col" className="hidden px-2 py-3 text-right sm:table-cell sm:px-4">{phase}</th>
                  ))}
                  <th scope="col" className="px-2 py-3 text-right sm:px-4">{sprint ? "Leader gap" : "Best lap"}</th>
                  {!qualifying && <th scope="col" className="px-2 py-3 text-right sm:px-4">{sprint ? "Pts" : "Gap"}</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.driverNumber} className="border-t border-divider">
                    <td className="px-2 py-3 font-semibold text-coral sm:px-4">{row.status ?? row.position ?? "—"}</td>
                    <th scope="row" className="px-2 py-3 font-semibold sm:px-4">
                      {row.driverName}
                      {row.teamName && <span className="block text-xs font-normal text-muted">{row.teamName}</span>}
                      {qualifying && (
                        <span className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-xs font-normal text-muted sm:hidden">
                          {phases.map((phase, index) => (
                            <span key={phase} className="whitespace-nowrap">{phase} {formatLap(row.phaseTimes?.[index] ?? null)}</span>
                          ))}
                        </span>
                      )}
                    </th>
                    {qualifying && phases.map((phase, index) => (
                      <td key={phase} className="hidden whitespace-nowrap px-2 py-3 text-right font-mono text-xs sm:table-cell sm:px-4">
                        {formatLap(row.phaseTimes?.[index] ?? null)}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-xs sm:px-4">
                      {sprint ? formatGap(row.position === 1 ? null : row.gapToLeader) : formatLap(row.bestLapSeconds)}
                    </td>
                    {!qualifying && (
                      <td className="whitespace-nowrap px-2 py-3 text-right font-mono text-xs sm:px-4">
                        {sprint ? row.points ?? "—" : formatGap(row.position === 1 ? null : row.gapToLeader)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
