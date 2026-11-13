import { Router } from "express";
import { getAuth } from "@clerk/express";

import { requireClerkAuth } from "../../middleware/clerkAuth.js";

const router = Router();

// Protected Clerk authentication test
router.get("/protected-test", requireClerkAuth, (req, res) => {
  const { userId } = getAuth(req);

  return res.status(200).json({
    success: true,
    message: "Clerk authentication verified successfully.",
    userId,
  });
});

export default router;
