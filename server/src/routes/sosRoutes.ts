import { Router } from "express";
import { sosController } from "../controllers/sosController.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireRole } from "../middleware/requireRole.js";
import { validateBody } from "../middleware/validate.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { createSOSSchema, updateSOSStatusSchema } from "../utils/validation.js";

export const sosRouter = Router();

// Every SOS route requires a valid session — role is checked per-route below.
sosRouter.use(authenticate);

// POST /sos — CITIZEN only.
sosRouter.post(
  "/",
  requireRole("CITIZEN"),
  validateBody(createSOSSchema),
  asyncHandler(sosController.create),
);

// GET /sos/mine — CITIZEN only. Registered before /:id so "mine"
 // cannot be interpreted as an SOS id.
sosRouter.get("/mine", requireRole("CITIZEN"), asyncHandler(sosController.listMine));

// GET /sos/active — RESCUE_TEAM only. Registered before /:id so it
// isn't swallowed by the :id param route.
sosRouter.get("/active", requireRole("RESCUE_TEAM"), asyncHandler(sosController.listActive));

// GET /sos/:id — RESCUE_TEAM only.
sosRouter.get("/:id", requireRole("RESCUE_TEAM"), asyncHandler(sosController.getById));

// POST /sos/:id/assign — RESCUE_TEAM only.
sosRouter.post("/:id/assign", requireRole("RESCUE_TEAM"), asyncHandler(sosController.assign));

// PATCH /sos/:id/status — RESCUE_TEAM only (further restricted to the
// assigned team member inside sosService.updateStatus).
sosRouter.patch(
  "/:id/status",
  requireRole("RESCUE_TEAM"),
  validateBody(updateSOSStatusSchema),
  asyncHandler(sosController.updateStatus),
);
