import { Router } from "express";

import { requireClerkAuth } from "../middleware/clerkAuth.js";
import { requireRegisteredUser } from "../middleware/requireRegisteredUser.js";

import { getDashboardSummary } from "../controllers/dashboard.controller.js";

const router = Router();

// All dashboard endpoints require authentication and registration
router.use(requireClerkAuth, requireRegisteredUser);

// Dashboard summary
router.get("/summary", getDashboardSummary);

export default router;
