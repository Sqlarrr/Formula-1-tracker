import type { CalendarRace, RaceSession } from "./jolpica.ts";

type OpenF1Session = {
  session_key: number;
  meeting_key: number;
  session_name: string;
  country_name: string;
  date_start: string;
  is_cancelled?: boolean;
};

type OpenF1Result = {
  driver_number: number;
  position: number | null;
  duration?: number | (number | null)[] | null;
  gap_to_leader?: number | string | (number | null)[] | null;
  number_of_laps?: number | null;
  points?: number | null;
  dnf?: boolean;
  dns?: boolean;
  dsq?: boolean;
};

type OpenF1Driver = {
  driver_number: number;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  team_name?: string;
};

const baseUrl = "https://api.openf1.org/v1/";
const resultsTtl = 300_000;
const cache = new Map<string, { expiresAt: number; data: Promise<unknown[]> }>();

function read<T>(resource: string, parameters: Record<string, string>, maxAge: number) {
  const url = new URL(resource, baseUrl);
  url.search = new URLSearchParams(parameters).toString();
  const key = url.toString();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data as Promise<T[]>;

  const data = (async () => {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "Formula-1-Tracker/0.1" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`OpenF1 request failed (HTTP ${response.status})`);
    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) throw new Error("OpenF1 returned an invalid response");
    return rows;
  })();
  cache.set(key, { expiresAt: Date.now() + maxAge, data });
  void data.catch(() => {
    if (cache.get(key)?.data === data) cache.delete(key);
  });
  return data as Promise<T[]>;
}

const countryAliases: Record<string, string> = {
  uk: "unitedkingdom",
  greatbritain: "unitedkingdom",
  usa: "unitedstates",
  unitedstatesofamerica: "unitedstates",
  uae: "unitedarabemirates",
};

function countryKey(name: string) {
  const key = name.normalize("NFD").toLowerCase().replace(/[^a-z]/g, "");
  return countryAliases[key] ?? key;
}

export async function getWeekendSessionResults(race: CalendarRace, session: RaceSession) {
  const availability = (status: "pending" | "unavailable") => ({
    session,
    status,
    results: [],
  });
  if (race.season < 2023) return availability("unavailable");

  // A date without a time gives us no reliable cutoff within that day.
  const scheduledAt = Date.parse(`${session.date}T${session.timeUtc ?? "00:00:00Z"}`);
  if (scheduledAt > Date.now()) return availability("pending");

  const schedule = await read<OpenF1Session>("sessions", { year: String(race.season) }, 900_000);
  const meetings = schedule.filter((entry) =>
    entry.session_name === "Race" && !entry.is_cancelled
    && entry.date_start.slice(0, 10) === race.date
    && countryKey(entry.country_name) === countryKey(race.circuit.country)
  );
  if (meetings.length !== 1) return availability("unavailable");

  const isSprintQualifying = session.id === "sprint-qualifying" || session.id === "sprint-shootout";
  const matches = schedule.filter((entry) =>
    entry.meeting_key === meetings[0].meeting_key && !entry.is_cancelled &&
    (entry.session_name === session.name ||
      (isSprintQualifying && ["Sprint Qualifying", "Sprint Shootout"].includes(entry.session_name)))
  );
  if (matches.length !== 1) return availability("unavailable");

  const query = { session_key: String(matches[0].session_key) };
  const results = await read<OpenF1Result>("session_result", query, resultsTtl);
  if (!results.length) return availability("pending");

  const drivers = await read<OpenF1Driver>("drivers", query, 86_400_000);
  const byNumber = new Map(drivers.map((driver) => [driver.driver_number, driver]));
  return {
    session,
    status: "available" as const,
    results: results.map((result) => {
      const driver = byNumber.get(result.driver_number);
      const name = [driver?.first_name, driver?.last_name].filter(Boolean).join(" ");
      const { duration } = result;
      const phaseTimes = Array.isArray(duration)
        ? Array.from({ length: 3 }, (_, index) => duration[index] ?? null)
        : null;
      const recordedLaps = phaseTimes?.filter((time): time is number =>
        typeof time === "number" && Number.isFinite(time) && time > 0
      ) ?? [];
      const bestLapSeconds = recordedLaps.length > 0
        ? Math.min(...recordedLaps)
        : session.id.startsWith("practice-") && typeof result.duration === "number" && result.duration > 0
          ? result.duration
          : null;
      return {
        driverNumber: result.driver_number,
        driverName: name || driver?.full_name || `Car #${result.driver_number}`,
        teamName: driver?.team_name ?? null,
        position: result.position,
        bestLapSeconds,
        phaseTimes,
        gapToLeader: Array.isArray(result.gap_to_leader) ? null : result.gap_to_leader ?? null,
        lapsCompleted: result.number_of_laps ?? null,
        points: result.points ?? null,
        status: result.dsq ? "DSQ" : result.dns ? "DNS" : result.dnf ? "DNF" : null,
      };
    }).sort((left, right) => (left.position ?? Infinity) - (right.position ?? Infinity)),
  };
}
