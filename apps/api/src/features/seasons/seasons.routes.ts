// imports for the express router and the getSeasonCalendar function from the Jolpica provider
import { Router } from "express";
import { getAvailableSeasons, getSeasonCalendar } from "../../providers/jolpica.ts";

// create a new express router for the seasons routes
export const seasonsRouter = Router();

seasonsRouter.get("/", async (_request, response) => {
  try {
    const seasons = await getAvailableSeasons();
    const currentYear = new Date().getUTCFullYear();
    const defaultSeason = seasons.find((year) => year <= currentYear) ?? seasons.at(-1);

    if (defaultSeason === undefined) {
      response.status(503).json({ error: "No race seasons are available yet." });
      return;
    }

    response.json({ defaultSeason, seasons });
  } catch (error) {
    console.error("Failed to load the list of seasons:", error);
    response.status(502).json({ error: "The season list is temporarily unavailable." });
  }
});

// GET /:year/races route handler to fetch the race calendar for a given season year
seasonsRouter.get("/:year/races", async (request, response) => {
  const yearParam = request.params.year;
  const year = Number(yearParam);

  if (!/^\d{4}$/.test(yearParam) || year < 1950) {
    // validate the year parameter to ensure it's a four-digit number and not earlier than 1950
    response.status(400).json({
      error: "Enter a four-digit season year of 1950 or later.",
    });
    return;
  }

  try {
    const races = await getSeasonCalendar(year); // await the adapted getSeasonCalendar function to fetch the race calendar for the specified year

    if (races.length === 0) {
      // check if the races array is empty and return a 404 error if no races are found for the specified year
      response.status(404).json({
        error: `No races found for the ${year} season.`,
      });
      return;
    }

    // respond with the season year and the races array in JSON format
    response.json({ season: year, races });
  } catch (error) {
    console.error(`Failed to load the ${year} calendar:`, error);
    response.status(502).json({
      error: "The race calendar provider is temporarily unavailable.", // return a 502 error if the race calendar provider is temporarily unavailable
    });
  }
});
