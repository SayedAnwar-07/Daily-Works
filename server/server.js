import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

// Alarm scheduler
import {
  startAlarmScheduler,
  stopAlarmScheduler,
} from "./services/alarmScheduler.service.js";

// Push notification sender
import { sendPushNotification } from "./services/pushNotification.service.js";

const PORT = process.env.PORT || 5000;

// Store HTTP server instance
let server;

// ==================================================
// START SERVER
// ==================================================

const startServer = async () => {
  try {
    // 1. Connect to MongoDB first
    await connectDB();

    console.log("MongoDB connected successfully.");

    // 2. Start the Express server
    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });

    // 3. Start background alarm scheduler
    // Checks scheduled tasks every 15 seconds.
    // Sends push notifications through sendPushNotification.
    startAlarmScheduler({
      sendNotification: sendPushNotification,
      intervalMs: 15 * 1000,
    });

    console.log("Background alarm scheduler initialized.");
  } catch (error) {
    console.error("Server Startup Failed:", error.message);
    process.exit(1);
  }
};

// ==================================================
// GRACEFUL SERVER SHUTDOWN
// ==================================================

const shutdownServer = async (signal) => {
  console.log(`${signal} received. Shutting down server...`);

  // Stop background alarm scheduler
  stopAlarmScheduler();

  // Close HTTP server
  if (server) {
    server.close(async () => {
      console.log("HTTP server closed.");

      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

// Handle termination signals
process.on("SIGINT", () => shutdownServer("SIGINT"));

process.on("SIGTERM", () => shutdownServer("SIGTERM"));

// ==================================================
// INITIALIZE APPLICATION
// ==================================================

startServer();
