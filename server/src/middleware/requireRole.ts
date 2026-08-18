import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";
import type { Role } from "../types/auth.types.js";

/**
 * Role guard, meant to run after `authenticate`. Kept as a small
 * factory so future routes (SOS, rescue dashboard, etc. — out of
 * scope for this phase) can do `requireRole("RESCUE_TEAM")` without
 * duplicating the check, per the Phase B1 spec.
 */
export function requireRole(role: Role) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(AppError.unauthorized("Authentication required.", "NO_TOKEN"));
      return;
    }
    if (req.auth.role !== role) {
      next(AppError.forbidden("You do not have access to this resource.", "FORBIDDEN_ROLE"));
      return;
    }
    next();
  };
}
