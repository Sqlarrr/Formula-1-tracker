import { Router } from "express";
import { getRaceResults, getSeasonCalendar } from "../../providers/jolpica.ts";

export const racesRouter = Router();

racesRouter.get("/:year/:round", async (request, response) => {
  // GET /:year/:round route handler to fetch race details and results for a specific season year and round
  const { year: yearParam, round: roundParam } = request.params;
  const year = Number(yearParam);
  const round = Number(roundParam);

  if (
    !/^\d{4}$/.test(yearParam) ||
    year < 1950 ||
    !/^[1-9]\d*$/.test(roundParam) ||
    !Number.isSafeInteger(round)
  ) {
    response.status(400).json({
      error:
        "Enter a season year of 1950 or later and a positive round number.",
    });
    return;
  }

  try {
    const calendar = await getSeasonCalendar(year);
    const race = calendar.find((entry) => entry.round === round);

    if (!race) {
      response.status(404).json({
        error: `Round ${round} was not found in the ${year} season.`,
      });
      return;
    }

    const results = await getRaceResults(year, round);
    response.json({ race, results });
  } catch (error) {
    console.error(`Failed to load race ${year}/${round}:`, error);
    response.status(502).json({
      error: "The race data provider is temporarily unavailable.",
    });
  }
});
