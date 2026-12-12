import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { clerkMiddleware } from "@clerk/express";

import connectDB from "./config/db.js";
import { timingSafeEqual } from "node:crypto";
import { checkScheduledAlarms } from "./services/alarmScheduler.service.js";
import { sendPushNotification } from "./services/pushNotification.service.js";

// Import API routes
import userRouter from "./routes/user.route.js";
import taskRouter from "./routes/task.route.js";
import noteRouter from "./routes/note.route.js";
import dashboardRouter from "./routes/dashboard.route.js";
import pushSubscriptionRouter from "./routes/pushSubscription.routes.js";

const app = express();

// ==================================================
// APPLICATION CONFIGURATION
// ==================================================

app.disable("x-powered-by");

// ==================================================
// TRUSTED FRONTEND ORIGINS
// ==================================================

const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,https://daily-works-client.vercel.app"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

console.log("Allowed frontend origins:", allowedOrigins);

// ==================================================
// CORS CONFIGURATION
// ==================================================

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests without Origin (Postman, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, "");

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    console.error("Blocked CORS origin:", origin);

    return callback(new Error("Not allowed by CORS"));
  },

  credentials: true,

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  // Reflect requested headers during preflight.
  allowedHeaders: ["Content-Type", "Authorization"],

  optionsSuccessStatus: 204,
};

// IMPORTANT:
// Register CORS before Helmet, Clerk and API routes.

app.use(cors(corsOptions));

// Explicit preflight handling
app.options(/.*/, cors(corsOptions));

// ==================================================
// SECURITY MIDDLEWARE
// ==================================================

app.use(helmet());

// ==================================================
// REQUEST BODY PARSING
// ==================================================

app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

// ==================================================
// CLERK AUTHENTICATION
// ==================================================

app.use(
  clerkMiddleware({
    authorizedParties: allowedOrigins,
  }),
);

// ==================================================
// API RATE LIMITING
// ==================================================

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 100,

  standardHeaders: "draft-8",

  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// ==================================================
// ROOT ENDPOINT
// ==================================================

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Daily Life Track API is running!",
  });
});

// ==================================================
// HEALTH CHECK
// ==================================================

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

// ==================================================
// DATABASE CONNECTION
// ==================================================

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// ==================================================
// EXTERNAL ALARM SCHEDULER
// GET /api/cron/alarms
// Called by cron-job.org once per minute.
// ==================================================

app.get("/api/cron/alarms", async (req, res, next) => {
  try {
    const expectedSecret = process.env.CRON_SECRET;
    const authorization = req.get("authorization") || "";
    const suppliedSecret = authorization.startsWith("Bearer ")
      ? authorization.slice(7)
      : "";

    if (!expectedSecret) {
      return res.status(503).json({
        success: false,
        message: "Alarm scheduler is not configured.",
      });
    }

    const expectedBuffer = Buffer.from(expectedSecret);
    const suppliedBuffer = Buffer.from(suppliedSecret);

    const validSecret =
      expectedBuffer.length === suppliedBuffer.length &&
      timingSafeEqual(expectedBuffer, suppliedBuffer);

    if (!validSecret) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized scheduler request.",
      });
    }

    await checkScheduledAlarms(sendPushNotification);

    return res.status(200).json({
      success: true,
      message: "Scheduled alarm check completed.",
      checkedAt: new Date().toISOString(),
    });
  } catch (error) {
    return next(error);
  }
});

// ==================================================
// API ROUTES
// ==================================================

app.use("/api/auth", userRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/notes", noteRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/push-subscriptions", pushSubscriptionRouter);

// ==================================================
// FILE UPLOAD ERROR HANDLER
// ==================================================

app.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      message: "Image cannot exceed 5 MB.",
    });
  }

  return next(err);
});

// ==================================================
// 404 - ROUTE NOT FOUND
// ==================================================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "API route not found",
    path: req.originalUrl,
  });
});

// ==================================================
// GLOBAL ERROR HANDLER
// ==================================================

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error("API Error:", err);

  const statusCode = err.statusCode || err.status || 500;

  const isClientError = statusCode >= 400 && statusCode < 500;

  return res.status(statusCode).json({
    success: false,
    message:
      isClientError || process.env.NODE_ENV !== "production"
        ? err.message || "Something went wrong"
        : "Internal server error",
  });
});

export default app;
