import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import {
  loginSchema,
  registerRescueSchema,
  registerSchema,
  rescueLoginSchema,
} from "../utils/validation.js";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), asyncHandler(authController.register));

authRouter.post(
  "/register/rescue",
  validateBody(registerRescueSchema),
  asyncHandler(authController.registerRescue),
);

authRouter.post("/login", validateBody(loginSchema), asyncHandler(authController.login));

authRouter.post(
  "/login/citizen",
  validateBody(loginSchema),
  asyncHandler(authController.loginCitizen),
);

authRouter.post(
  "/login/rescue",
  validateBody(rescueLoginSchema),
  asyncHandler(authController.loginRescue),
);

authRouter.post("/logout", asyncHandler(authController.logout));

export const meRouter = Router();
meRouter.get("/me", authenticate, asyncHandler(authController.me));
