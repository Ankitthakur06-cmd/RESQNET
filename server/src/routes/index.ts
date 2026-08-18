import { Router } from "express";
import { authRouter, meRouter } from "./authRoutes.js";
import { sosRouter } from "./sosRoutes.js";

export { healthRouter } from "./healthRoutes.js";

/**
 * Mounted at `/api` in app.ts to match VITE_API_BASE_URL
 * (client/.env.example: http://localhost:5000/api) — so
 * `apiClient.post("/auth/login")` resolves to
 * `/api/auth/login`, and GET /me resolves to `/api/me`, exactly as
 * client/src/api/authApi.ts expects. `/api/sos/*` matches
 * client/src/api/sosApi.ts the same way.
 */
export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use(meRouter); // GET /me (no /auth prefix — fixed frontend contract)
apiRouter.use("/sos", sosRouter);
