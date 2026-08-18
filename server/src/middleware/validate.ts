import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { AppError } from "../utils/AppError.js";

/**
 * Validates req.body against a zod schema and replaces it with the
 * parsed (trimmed/typed) result. On failure, forwards a single
 * AppError with the first validation issue's message — kept simple
 * since the frontend only ever displays one error string at a time
 * (authStore.error).
 */
export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      next(AppError.badRequest(firstIssue?.message ?? "Invalid request body.", "VALIDATION_ERROR"));
      return;
    }
    req.body = result.data;
    next();
  };
}
