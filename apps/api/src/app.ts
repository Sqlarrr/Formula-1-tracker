import express from "express";
import { seasonsRouter } from "./features/seasons/seasons.routes.ts";
import { racesRouter } from "./features/races/races.routes.ts";

export const app = express();

// Health check endpoint to verify that the API is running
app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

// Mount the seasons router at the /api/v1/seasons path
app.use("/api/v1/seasons", seasonsRouter);

// Mount the races router at the /api/v1/races path
app.use("/api/v1/races", racesRouter);
