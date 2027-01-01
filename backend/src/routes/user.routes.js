import { Router } from "express";
import { syncUser } from "../controllers/user.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { syncUserSchema } from "../validators/user.validator.js";

const router = Router();

// POST /api/users/sync — Validates Clerk payload and syncs to Neon PostgreSQL
router.post("/sync", validate(syncUserSchema), syncUser);

export default router;