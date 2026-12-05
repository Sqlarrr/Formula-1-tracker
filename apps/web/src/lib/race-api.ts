export type RaceSession = {
  id: string;
  name: string;
  date: string;
  timeUtc: string | null;
};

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

export type SeasonIndex = {
  defaultSeason: number;
  seasons: number[];
};

export type SeasonCalendar = {
  season: number;
  races: CalendarRace[];
};

export type RaceDetail = {
  race: CalendarRace;
  results: {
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
  }[];
};

const raceDate = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "long",
  timeZone: "UTC",
});

export function formatRaceDate(date: string) {
  return raceDate.format(new Date(`${date}T00:00:00Z`));
}

export type WeekendSessionResults = {
  session: RaceSession;
  status: "available" | "pending" | "unavailable";
  results: {
    driverNumber: number;
    driverName: string;
    teamName: string | null;
    position: number | null;
    bestLapSeconds: number | null;
    phaseTimes: (number | null)[] | null;
    gapToLeader: number | string | null;
    points: number | null;
    status: string | null;
  }[];
};

export function formatLap(seconds: number | null) {
  if (seconds === null) return "—";
  const millis = Math.round(seconds * 1000);
  const remainder = ((millis % 60_000) / 1000).toFixed(3).padStart(6, "0");
  return `${Math.floor(millis / 60_000)}:${remainder}`;
}

export function formatGap(gap: number | string | null) {
  if (gap === null) return "—";
  return typeof gap === "number" ? `+${gap.toFixed(3)}s` : gap;
}
