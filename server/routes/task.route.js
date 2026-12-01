import { Router } from "express";

import { requireClerkAuth } from "../middleware/clerkAuth.js";

import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  startTask,
  pauseTask,
  delayTask,
  completeTask,
  getTaskHistory,
} from "../controllers/task.controller.js";

const router = Router();

// ============================================
// Authentication
// All task routes require Clerk authentication
// ============================================

router.use(requireClerkAuth);

// ============================================
// Task History
// ============================================

// GET /api/tasks/history
router.get("/history", getTaskHistory);

// ============================================
// Task CRUD
// ============================================

// POST /api/tasks       → Create task
// GET  /api/tasks       → Get all my tasks

router.route("/").get(getTasks).post(createTask);

// ============================================
// Task Actions
// ============================================

// PATCH /api/tasks/:taskId/start
router.patch("/:taskId/start", startTask);

// PATCH /api/tasks/:taskId/pause
router.patch("/:taskId/pause", pauseTask);

// PATCH /api/tasks/:taskId/delay
router.patch("/:taskId/delay", delayTask);

// PATCH /api/tasks/:taskId/complete
router.patch("/:taskId/complete", completeTask);

// ============================================
// Single Task Operations
// ============================================

// GET    /api/tasks/:taskId  → Get single task
// PATCH  /api/tasks/:taskId  → Update task
// DELETE /api/tasks/:taskId → Delete task

router.route("/:taskId").get(getTaskById).patch(updateTask).delete(deleteTask);

export default router;
