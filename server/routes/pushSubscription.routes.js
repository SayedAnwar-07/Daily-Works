import express from "express";

import {
  savePushSubscription,
  getPushSubscriptions,
  deletePushSubscription,
} from "../controllers/pushSubscription.controller.js";

const router = express.Router();

// Save or update browser push subscription
router.post("/", savePushSubscription);

// Get logged-in user's subscriptions
router.get("/", getPushSubscriptions);

// Remove browser push subscription
router.delete("/", deletePushSubscription);

export default router;
