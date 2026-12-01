import { Router } from "express";

import { requireClerkAuth } from "../middleware/clerkAuth.js";

import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from "../controllers/note.controller.js";

const router = Router();

// All note routes require authentication
router.use(requireClerkAuth);

// Create and get all notes
router.route("/").get(getNotes).post(createNote);

// Single note operations
router.route("/:noteId").get(getNoteById).patch(updateNote).delete(deleteNote);

export default router;
