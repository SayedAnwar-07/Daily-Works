import { Router } from "express";

import { requireClerkAuth } from "../middleware/clerkAuth.js";
import { requireRegisteredUser } from "../middleware/requireRegisteredUser.js";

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
// Authentication + Registration
// ============================================

router.use(requireClerkAuth, requireRegisteredUser);

// ============================================
// Task History
// ============================================

// GET /api/tasks/history
router.get("/history", getTaskHistory);

// ============================================
// Task CRUD
// ============================================

// GET /api/tasks
// POST /api/tasks
router.route("/").get(getTasks).post(createTask);

// ============================================
// Task Actions
// ============================================

router.patch("/:taskId/start", startTask);

router.patch("/:taskId/pause", pauseTask);

router.patch("/:taskId/delay", delayTask);

router.patch("/:taskId/complete", completeTask);

// ============================================
// Single Task Operations
// ============================================

router.route("/:taskId").get(getTaskById).patch(updateTask).delete(deleteTask);

export default router;
