import { Router } from "express";
import { getRaceResults, getSeasonCalendar } from "../../providers/jolpica.ts";

import { getWeekendSessionResults } from "../../providers/openf1.ts";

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

racesRouter.get("/:year/:round/sessions/:sessionId/results", async (request, response) => {
  const { year: yearParam, round: roundParam, sessionId } = request.params;
  const year = Number(yearParam);
  const round = Number(roundParam);

  if (!/^\d{4}$/.test(yearParam) || year < 1950 ||
      !/^[1-9]\d*$/.test(roundParam) || !Number.isSafeInteger(round)) {
    response.status(400).json({ error: "Enter a valid season year and round number." });
    return;
  }

  try {
    const race = (await getSeasonCalendar(year)).find((entry) => entry.round === round);
    const session = race?.sessions.find((entry) => entry.id === sessionId && entry.id !== "race");

    if (!race || !session) {
      response.status(404).json({ error: "This session is not on the weekend schedule." });
      return;
    }

    response.json(await getWeekendSessionResults(race, session));
  } catch (error) {
    console.error(`Failed to load session ${year}/${round}/${sessionId}:`, error);
    response.status(502).json({ error: "Session timing is temporarily unavailable." });
  }
});
