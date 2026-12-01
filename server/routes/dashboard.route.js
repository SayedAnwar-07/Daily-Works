import { Router } from "express";

import { requireClerkAuth } from "../middleware/clerkAuth.js";

import { getDashboardSummary } from "../controllers/dashboard.controller.js";

const router = Router();

// All dashboard endpoints require authentication
router.use(requireClerkAuth);

// Dashboard summary
router.get("/summary", getDashboardSummary);

export default router;
