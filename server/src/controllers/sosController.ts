import type { Request, Response } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import { sosService } from "../services/sosService.js";
import { sendSuccess } from "../utils/responseEnvelope.js";
import { AppError } from "../utils/AppError.js";
import type { CreateSOSInputBody, UpdateSOSStatusInput } from "../utils/validation.js";

function requireAuth(req: Request) {
  if (!req.auth) {
    // authenticate() always runs first and would have already
    // rejected the request — unreachable in practice, here only to
    // satisfy strict typing on req.auth (mirrors authController.me).
    throw AppError.unauthorized("Authentication required.", "NO_TOKEN");
  }
  return req.auth;
}

export const sosController = {
  /** POST /sos — authenticated CITIZEN only (enforced by requireRole in routes). */
  async create(req: Request<ParamsDictionary, unknown, CreateSOSInputBody>, res: Response): Promise<void> {
    const auth = requireAuth(req);
    const result = await sosService.createSOS(auth.sub, req.body);
    sendSuccess(res, result, 201);
  },

  /** GET /sos/mine — authenticated CITIZEN only. */
  async listMine(req: Request, res: Response): Promise<void> {
    const auth = requireAuth(req);
    const result = await sosService.getMine(auth.sub);
    sendSuccess(res, result, 200);
  },

  /** GET /sos/active — RESCUE_TEAM only. */
  async listActive(_req: Request, res: Response): Promise<void> {
    const result = await sosService.getActiveQueue();
    sendSuccess(res, result, 200);
  },

  /** GET /sos/:id — RESCUE_TEAM only. */
  async getById(req: Request<{ id: string }>, res: Response): Promise<void> {
    const result = await sosService.getById(req.params.id);
    sendSuccess(res, result, 200);
  },

  /** POST /sos/:id/assign — RESCUE_TEAM only; assigns to the requesting user. */
  async assign(req: Request<{ id: string }>, res: Response): Promise<void> {
    const auth = requireAuth(req);
    const result = await sosService.assignToSelf(req.params.id, auth.sub);
    sendSuccess(res, result, 200);
  },

  /** PATCH /sos/:id/status — RESCUE_TEAM only; must be the assigned team member. */
  async updateStatus(
    req: Request<{ id: string }, unknown, UpdateSOSStatusInput>,
    res: Response,
  ): Promise<void> {
    const auth = requireAuth(req);
    const result = await sosService.updateStatus(req.params.id, auth.sub, req.body.status);
    sendSuccess(res, result, 200);
  },
};
