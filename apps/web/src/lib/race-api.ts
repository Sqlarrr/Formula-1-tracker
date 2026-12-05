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
