import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { clerkMiddleware } from "@clerk/express";

// Import API routes
import userRouter from "./routes/user.route.js";
import taskRouter from "./routes/task.route.js";
import noteRouter from "./routes/note.route.js";
import dashboardRouter from "./routes/dashboard.route.js";

const app = express();

// ==================================================
// APPLICATION CONFIGURATION
// ==================================================

app.disable("x-powered-by");

// ==================================================
// TRUSTED FRONTEND ORIGINS
// ==================================================

// Supports multiple comma-separated frontend origins.
// Example: http://localhost:5173,http://localhost:8081
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

// ==================================================
// SECURITY MIDDLEWARE
// ==================================================

app.use(helmet());

// ==================================================
// CORS CONFIGURATION
// ==================================================

// CORS must be registered before Clerk middleware.
// Requests without an Origin header are allowed for
// native mobile applications and tools such as Postman.

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin?.replace(/\/+$/, "");

      if (!origin || allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      console.error(`Blocked CORS origin: ${origin}`);

      return callback(new Error("Not allowed by CORS"));
    },

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    optionsSuccessStatus: 204,
  }),
);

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

// Verifies Clerk session tokens.
// Only trusted frontend origins should be included
// in authorizedParties. Never add the API URL here
// just because it is the backend server address.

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
// GET /
// ==================================================

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Daily Life Track API is running!",
  });
});

// ==================================================
// HEALTH CHECK
// GET /api/health
// ==================================================

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

// ==================================================
// API ROUTES
// ==================================================

// Authentication and user management
app.use("/api/auth", userRouter);

// Task management
app.use("/api/tasks", taskRouter);

// Notes management
app.use("/api/notes", noteRouter);

// Dashboard and productivity statistics
app.use("/api/dashboard", dashboardRouter);

// ==================================================
// 404 - ROUTE NOT FOUND
// ==================================================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "API route not found",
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

// ==================================================
// EXPORT APPLICATION
// ==================================================

export default app;
