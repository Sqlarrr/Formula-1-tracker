// base url for this api
// the trailing slash is important, as the api will return a 404 if it is missing
// it allows us to use the URL constructor to build the full url for each request
const BASE_URL = "https://api.jolpi.ca/ergast/f1/";

// type definitions for the Jolpica API response
// we will use these fields to read from one upstream race.
type JolpicaRace = {
  season: string;
  round: string;
  raceName: string;
  date: string;
  time?: string | null; // time could be absent as we might have missing data from older races/seasons.
  Circuit: {
    circuitId: string;
    circuitName: string;
    Location: {
      locality: string;
      country: string;
    };
  };
};

// type definitions for the Jolpica API calendar response
type JolpicaCalendarResponse = {
  MRData?: {
    RaceTable?: {
      Races?: JolpicaRace[];
    };
  };
};

// This will consist of the shape our app will use to represent a race in the calendar. We will map the Jolpica response to this shape.
export type CalendarRace = {
  season: number;
  round: number;
  name: string;
  date: string;
  timeUtc: string | null;
  circuit: {
    id: string;
    name: string;
    locality: string;
    country: string;
  };
};

// This function accepts a year.
export async function getSeasonCalendar(year: number): Promise<CalendarRace[]> {
  const url = new URL(`${year}/races/`, BASE_URL);
  url.searchParams.set("limit", "100");

  // fetch the calendar data from the Jolpica API
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Formula-1-Tracker/0.1",
    },
    signal: AbortSignal.timeout(8000),
  });

  // check if the response is ok, if not throw an error
  if (!response.ok) {
    throw new Error(
      `Jolpica calendar request failed (HTTP ${response.status})`,
    );
  }

  // parse the response as json and cast it to the JolpicaCalendarResponse type
  const data = (await response.json()) as JolpicaCalendarResponse | null;
  const races = data?.MRData?.RaceTable?.Races;

  // check if the races array is valid, if not throw an error
  if (!Array.isArray(races)) {
    throw new Error("Jolpica returned an invalid calendar response");
  }

  // map the Jolpica race data to our CalendarRace type and return it
  return races.map((race) => ({
    season: Number(race.season),
    round: Number(race.round),
    name: race.raceName,
    date: race.date,
    timeUtc: race.time ?? null,
    circuit: {
      id: race.Circuit.circuitId,
      name: race.Circuit.circuitName,
      locality: race.Circuit.Location.locality,
      country: race.Circuit.Location.country,
    },
  }));
}
