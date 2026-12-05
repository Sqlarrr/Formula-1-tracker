// base url for this api
// the trailing slash is important, as the api will return a 404 if it is missing
// it allows us to use the URL constructor to build the full url for each request
const BASE_URL = "https://api.jolpi.ca/ergast/f1/";

// type definitions for the Jolpica API response
// we will use these fields to read from one upstream race.
type JolpicaSession = { date: string; time?: string | null };

type JolpicaRace = {
  season: string;
  round: string;
  raceName: string;
  date: string;
  time?: string | null; // time could be absent as we might have missing data from older races/seasons.
  FirstPractice?: JolpicaSession | null;
  SecondPractice?: JolpicaSession | null;
  ThirdPractice?: JolpicaSession | null;
  SprintShootout?: JolpicaSession | null;
  SprintQualifying?: JolpicaSession | null;
  Sprint?: JolpicaSession | null;
  Qualifying?: JolpicaSession | null;
  Circuit: {
    circuitId: string;
    circuitName: string;
    Location: {
      locality: string;
      country: string;
    };
  };
};

type JolpicaRacesResponse<TRace> = {
  MRData?: {
    RaceTable?: {
      Races?: TRace[];
    };
  };
};

export type RaceSession = {
  id: WeekendSessionId;
  name: string;
  date: string;
  timeUtc: string | null;
};

// This will consist of the shape our app will use to represent a race in the calendar. We will map the Jolpica response to this shape.
export type CalendarRace = {
  season: number;
  round: number;
  name: string;
  date: string;
  timeUtc: string | null;
  sessions: RaceSession[];
  circuit: {
    id: string;
    name: string;
    locality: string;
    country: string;
  };
};

const PAGE_SIZE = 100;

async function fetchJolpicaJson<T>(path: string, offset = 0): Promise<T | null> {
  const url = new URL(path, BASE_URL);
  url.searchParams.set("limit", String(PAGE_SIZE));
  url.searchParams.set("offset", String(offset));

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Formula-1-Tracker/0.1",
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Jolpica request failed (HTTP ${response.status})`);
  }

  return (await response.json()) as T | null;
}

async function fetchJolpicaRaces<TRace>(path: string): Promise<TRace[]> {
  const data = await fetchJolpicaJson<JolpicaRacesResponse<TRace>>(path);
  const races = data?.MRData?.RaceTable?.Races;

  if (!Array.isArray(races)) {
    throw new Error("Jolpica returned an invalid race response");
  }

  return races;
}

type JolpicaSeasonsResponse = {
  MRData?: { SeasonTable?: { Seasons?: { season: string }[] } };
};

export async function getAvailableSeasons(): Promise<number[]> {
  const seasons = new Set<number>();

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const data = await fetchJolpicaJson<JolpicaSeasonsResponse>("seasons/", offset);
    const page = data?.MRData?.SeasonTable?.Seasons;
    if (!Array.isArray(page)) {
      throw new Error("Jolpica returned an invalid season list");
    }

    for (const entry of page) {
      if (!/^[1-9]\d{3}$/.test(entry.season)) {
        throw new Error("Jolpica returned an invalid season year");
      }
      seasons.add(Number(entry.season));
    }

    if (page.length < PAGE_SIZE) break;
  }

  return [...seasons].sort((left, right) => right - left);
}

const weekendSessions = [
  ["FirstPractice", "Practice 1", "practice-1"],
  ["SecondPractice", "Practice 2", "practice-2"],
  ["ThirdPractice", "Practice 3", "practice-3"],
  ["SprintShootout", "Sprint Shootout", "sprint-shootout"],
  ["SprintQualifying", "Sprint Qualifying", "sprint-qualifying"],
  ["Sprint", "Sprint", "sprint"],
  ["Qualifying", "Qualifying", "qualifying"],
] as const;

export type WeekendSessionId = typeof weekendSessions[number][2] | "race";

function getWeekendSessions(race: JolpicaRace): RaceSession[] {
  const sessions = weekendSessions.flatMap(([key, name, id]) => {
    const session = race[key];
    return session?.date ? [{ id, name, date: session.date, timeUtc: session.time ?? null }] : [];
  });
  const main: RaceSession = { id: "race", name: "Race", date: race.date, timeUtc: race.time ?? null };

  return [...sessions, main].sort((left, right) => (
    left.date.localeCompare(right.date) ||
    (left.timeUtc ?? "99").localeCompare(right.timeUtc ?? "99")
  ));
}

// fetch the race calendar for a given season year from the Jolpica API and map it to our app's CalendarRace shape
export async function getSeasonCalendar(year: number): Promise<CalendarRace[]> {
  const races = await fetchJolpicaRaces<JolpicaRace>(`${year}/races/`);

  return races.map((race) => ({
    season: Number(race.season),
    round: Number(race.round),
    name: race.raceName,
    date: race.date,
    timeUtc: race.time ?? null,
    sessions: getWeekendSessions(race),
    circuit: {
      id: race.Circuit.circuitId,
      name: race.Circuit.circuitName,
      locality: race.Circuit.Location.locality,
      country: race.Circuit.Location.country,
    },
  }));
}

type JolpicaResult = {
  Time?: { millis?: string | null } | null;
  position: string;
  positionText: string;
  grid?: string | null;
  laps?: string | null;
  points: string;
  status?: string | null;
  Driver: {
    driverId: string;
    givenName: string;
    familyName: string;
  };
  Constructor?: { name: string } | null;
};

export type RaceResult = {
  gapToLeader: number | string | null;
  intervalAheadSeconds: number | null;
  position: number;
  positionText: string;
  gridPosition: number | null;
  lapsCompleted: number | null;
  points: number;
  status: string | null;
  driverId: string;
  driverName: string;
  teamName: string | null;
};

function elapsedMillis(result: JolpicaResult) {
  const value = Number(result.Time?.millis);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function intervalBetween(result: JolpicaResult, ahead: JolpicaResult | undefined) {
  if (!ahead || !/^\d+$/.test(result.positionText) || !/^\d+$/.test(ahead.positionText)) return null;
  if (!result.laps || result.laps !== ahead.laps) return null;
  const current = elapsedMillis(result);
  const previous = elapsedMillis(ahead);
  if (current === null || previous === null || current < previous) return null;
  return (current - previous) / 1000;
}

export async function getRaceResults(
  year: number,
  round: number,
): Promise<RaceResult[]> {
  const [race] = await fetchJolpicaRaces<{ Results: JolpicaResult[] }>(
    `${year}/${round}/results/`,
  );

  if (!race) {
    return [];
  }

  if (!Array.isArray(race.Results)) {
    throw new Error("Jolpica returned an invalid race classification");
  }

  const leader = race.Results.find((result) => result.positionText === "1");

  return race.Results.map((result, index, results) => {
    const grid = Number(result.grid);
    const lapsDown = Number(leader?.laps) - Number(result.laps);
    const isLapped = /^(Lapped|\+\d+ Laps?)$/i.test(result.status ?? "");
    let gapToLeader: RaceResult["gapToLeader"] = intervalBetween(result, leader);
    if (isLapped && result.laps && lapsDown > 0) {
      gapToLeader = "+" + lapsDown + (lapsDown === 1 ? " lap" : " laps");
    }

    return {
      gapToLeader,
      intervalAheadSeconds: intervalBetween(result, results[index - 1]),
      position: Number(result.position),
      positionText: result.positionText,
      gridPosition: grid > 0 ? grid : null,
      lapsCompleted: result.laps ? Number(result.laps) : null,
      points: Number(result.points),
      status: result.status ?? null,
      driverId: result.Driver.driverId,
      driverName: `${result.Driver.givenName} ${result.Driver.familyName}`,
      teamName: result.Constructor?.name ?? null,
    };
  });
}
