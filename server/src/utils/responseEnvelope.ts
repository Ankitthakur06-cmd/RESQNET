import { randomUUID } from "node:crypto";
import type { Response } from "express";

/**
 * Every success response must match the frontend's
 * `BackendEnvelope<T>` (client/src/types/api.types.ts):
 *
 *   { success: true, data: <payload>, requestId, timestamp }
 *
 * Error responses are read by the frontend's Axios error
 * interceptor (`toApiError` in client/src/api/apiClient.ts), which
 * looks for top-level `code` and `message` fields on the response
 * body — NOT nested under `data` or `error`. So error bodies use a
 * flat shape instead of the success envelope.
 */
export function sendSuccess<T>(res: Response, data: T, status = 200): Response {
  return res.status(status).json({
    success: true,
    data,
    requestId: randomUUID(),
    timestamp: new Date().toISOString(),
  });
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
): Response {
  return res.status(status).json({
    success: false,
    code,
    message,
    requestId: randomUUID(),
    timestamp: new Date().toISOString(),
  });
}
