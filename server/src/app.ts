import express, { type Express } from "express";
import cors from "cors";
import { corsOrigins } from "./config/env.js";
import { apiRouter, healthRouter } from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: corsOrigins,
      credentials: true,
    }),
  );
  app.use(express.json());

  // Health check lives at the root (conventional for infra probes),
  // not under /api.
  app.use(healthRouter);

  // Everything else matches VITE_API_BASE_URL's /api prefix.
  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
