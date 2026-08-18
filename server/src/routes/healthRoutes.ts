import { Router } from "express";
import { prisma } from "../config/prisma.js";
import { sendSuccess } from "../utils/responseEnvelope.js";

export const healthRouter = Router();

/** GET /health — reports process + DB status. Never exposes credentials. */
healthRouter.get("/health", async (_req, res) => {
  let database: "connected" | "unreachable" = "unreachable";
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = "connected";
  } catch {
    database = "unreachable";
  }

  sendSuccess(res, { status: "ok", database });
});
