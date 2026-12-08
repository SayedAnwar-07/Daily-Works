import express from "express";

import {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from "../controllers/note.controller.js";

import { uploadNoteImageController } from "../controllers/noteImage.controller.js";

import { uploadNoteImage } from "../middleware/noteImageUpload.js";

import { requireClerkAuth } from "../middleware/clerkAuth.js";

import { requireRegisteredUser } from "../middleware/requireRegisteredUser.js";

const router = express.Router();

// Protect all note routes
router.use(requireClerkAuth, requireRegisteredUser);

// CLOUDINARY IMAGE UPLOAD
router.post(
  "/images",
  uploadNoteImage.single("image"),
  uploadNoteImageController,
);

// NOTE CRUD
router.post("/", createNote);

router.get("/", getNotes);

router.get("/:noteId", getNoteById);

router.patch("/:noteId", updateNote);

router.delete("/:noteId", deleteNote);

export default router;
