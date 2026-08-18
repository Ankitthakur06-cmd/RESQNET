import type { Request, Response } from "express";
import { authService } from "../services/authService.js";
import { sendSuccess } from "../utils/responseEnvelope.js";
import { AppError } from "../utils/AppError.js";
import type {
  LoginInput,
  RegisterInput,
  RegisterRescueInput,
  RescueLoginInput,
} from "../utils/validation.js";

export const authController = {
  async register(req: Request<unknown, unknown, RegisterInput>, res: Response): Promise<void> {
    const result = await authService.register(req.body);
    sendSuccess(res, result, 201);
  },

  async registerRescue(req: Request<unknown, unknown, RegisterRescueInput>, res: Response): Promise<void> {
    const result = await authService.registerRescue(req.body);
    sendSuccess(res, result, 201);
  },

  async login(req: Request<unknown, unknown, LoginInput>, res: Response): Promise<void> {
    const result = await authService.login(req.body);
    sendSuccess(res, result, 200);
  },

  async loginCitizen(req: Request<unknown, unknown, LoginInput>, res: Response): Promise<void> {
    const result = await authService.loginCitizen(req.body);
    sendSuccess(res, result, 200);
  },

  async loginRescue(req: Request<unknown, unknown, RescueLoginInput>, res: Response): Promise<void> {
    const result = await authService.loginRescue(req.body);
    sendSuccess(res, result, 200);
  },

  async me(req: Request, res: Response): Promise<void> {
    if (!req.auth) {
      throw AppError.unauthorized("Authentication required.", "NO_TOKEN");
    }
    const user = await authService.getPublicUserById(req.auth.sub);
    sendSuccess(res, user, 200);
  },

  async logout(_req: Request, res: Response): Promise<void> {
    sendSuccess(res, null, 200);
  },
};
