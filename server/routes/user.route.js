import { Router } from "express";
import { getAuth } from "@clerk/express";

import { requireClerkAuth } from "../middleware/clerkAuth.js";

import {
  syncClerkUser,
  getCurrentUser,
} from "../controllers/user.controller.js";

const router = Router();

// Register new application user
router.post("/register", requireClerkAuth, syncClerkUser);

// Get existing application user
router.get("/me", requireClerkAuth, getCurrentUser);

// Authentication test
router.get("/protected-test", requireClerkAuth, (req, res) => {
  const { userId } = getAuth(req);

  return res.status(200).json({
    success: true,
    message: "Clerk authentication verified successfully.",
    userId,
  });
});

export default router;
