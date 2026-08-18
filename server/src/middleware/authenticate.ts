import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import type { JwtPayload } from "../types/auth.types.js";

const BEARER_PREFIX = "Bearer ";

function isJwtPayload(value: unknown): value is JwtPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    "sub" in value &&
    "role" in value &&
    typeof (value as Record<string, unknown>).sub === "string"
  );
}

/**
 * Verifies `Authorization: Bearer <token>` and attaches the decoded
 * payload to `req.auth`. This is the real authorization boundary —
 * the frontend's ProtectedRoute is UX-only and must never be trusted
 * (see client README's Security considerations section).
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header("Authorization");

  if (!header || !header.startsWith(BEARER_PREFIX)) {
    next(AppError.unauthorized("Missing or malformed Authorization header.", "NO_TOKEN"));
    return;
  }

  const token = header.slice(BEARER_PREFIX.length).trim();

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (!isJwtPayload(decoded)) {
      next(AppError.unauthorized("Invalid token.", "INVALID_TOKEN"));
      return;
    }
    req.auth = decoded;
    next();
  } catch {
    next(AppError.unauthorized("Invalid or expired token.", "INVALID_TOKEN"));
  }
}
