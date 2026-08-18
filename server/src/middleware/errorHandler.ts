import type { NextFunction, Request, Response } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import type { ParsedQs } from "qs";
import { AppError } from "../utils/AppError.js";
import { sendError } from "../utils/responseEnvelope.js";
import { env } from "../config/env.js";

/**
 * Wraps every JSON route so a rejected promise reaches the error handler
 * instead of crashing the process (Express 4 doesn't do this automatically
 * for async handlers).
 *
 * Generic over the same type parameters as Express's own RequestHandler
 * (P, ResBody, ReqBody, ReqQuery, Locals), each independently defaulted —
 * not constrained to a single fixed Request type. This is what lets a
 * route-specific handler (e.g. Request<{ id: string }, ...>) pass through
 * asyncHandler with its exact params/body types intact, exactly as if it
 * had been registered on the route directly without this wrapper.
 */
export function asyncHandler<
  P = ParamsDictionary,
  ResBody = unknown,
  ReqBody = unknown,
  ReqQuery = ParsedQs,
  Locals extends Record<string, unknown> = Record<string, unknown>,
>(
  handler: (
    req: Request<P, ResBody, ReqBody, ReqQuery, Locals>,
    res: Response<ResBody, Locals>,
    next: NextFunction,
  ) => Promise<void>,
) {
  return (
    req: Request<P, ResBody, ReqBody, ReqQuery, Locals>,
    res: Response<ResBody, Locals>,
    next: NextFunction,
  ): void => {
    handler(req, res, next).catch(next);
  };
}

/** 404 handler — always returns JSON, never an HTML error page (spec requirement). */
export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, 404, "ROUTE_NOT_FOUND", `No route: ${req.method} ${req.originalUrl}`);
}

/** Must be registered last, after all routes. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    sendError(res, err.status, err.code, err.message);
    return;
  }

  // Unexpected error — log full detail server-side, never leak internals to the client.
  console.error("[unhandled error]", err);
  sendError(
    res,
    500,
    "INTERNAL_ERROR",
    env.isProduction ? "Something went wrong. Please try again." : String(err),
  );
}
