import mongoose from "mongoose";
import { getAuth } from "@clerk/express";

import Note from "../models/note.model.js";

import {
  createNoteSchema,
  updateNoteSchema,
  noteQuerySchema,
} from "../validators/note.validator.js";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const createHttpError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Get authenticated Clerk user ID
const getClerkUserId = (req) => {
  const { userId } = getAuth(req);

  if (!userId) {
    throw createHttpError("Authentication required. Please sign in.", 401);
  }

  return userId;
};

// Validate request data
const parseRequest = (schema, data) => {
  const result = schema.safeParse(data);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join(".") || "Request"}: ${issue.message}`)
      .join(" ");

    throw createHttpError(message, 400);
  }

  return result.data;
};

// Find note belonging to authenticated user
const findOwnedNote = async (noteId, clerkUserId) => {
  if (!mongoose.isValidObjectId(noteId)) {
    throw createHttpError("Invalid note ID.", 400);
  }

  const note = await Note.findOne({
    _id: noteId,
    clerkUserId,
  });

  if (!note) {
    throw createHttpError("Note not found.", 404);
  }

  return note;
};

// Escape search input
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// --------------------------------------------------
// CREATE NOTE
// POST /api/notes
// --------------------------------------------------

export const createNote = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const payload = parseRequest(createNoteSchema, req.body);

    const note = await Note.create({
      ...payload,
      clerkUserId,
    });

    return res.status(201).json({
      success: true,
      message: "Note created successfully.",
      data: { note },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// GET ALL MY NOTES
// GET /api/notes
// --------------------------------------------------

export const getNotes = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const query = parseRequest(noteQuerySchema, req.query);

    const filter = { clerkUserId };

    // Search title and content
    if (query.search) {
      const searchRegex = new RegExp(escapeRegex(query.search), "i");

      filter.$or = [{ title: searchRegex }, { content: searchRegex }];
    }

    const skip = (query.page - 1) * query.limit;

    const sortDirection = query.sortOrder === "asc" ? 1 : -1;

    const sort = {
      [query.sortBy]: sortDirection,
      _id: sortDirection,
    };

    const [notes, total] = await Promise.all([
      Note.find(filter).sort(sort).skip(skip).limit(query.limit).lean(),

      Note.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Notes retrieved successfully.",

      data: { notes },

      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
        hasNextPage: skip + notes.length < total,
        hasPreviousPage: query.page > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// GET SINGLE NOTE
// GET /api/notes/:noteId
// --------------------------------------------------

export const getNoteById = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const note = await findOwnedNote(req.params.noteId, clerkUserId);

    return res.status(200).json({
      success: true,
      message: "Note retrieved successfully.",
      data: { note },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// UPDATE NOTE
// PATCH /api/notes/:noteId
// --------------------------------------------------

export const updateNote = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const payload = parseRequest(updateNoteSchema, req.body);

    const note = await findOwnedNote(req.params.noteId, clerkUserId);

    Object.assign(note, payload);

    await note.save();

    return res.status(200).json({
      success: true,
      message: "Note updated successfully.",
      data: { note },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// DELETE NOTE
// DELETE /api/notes/:noteId
// --------------------------------------------------

export const deleteNote = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const note = await findOwnedNote(req.params.noteId, clerkUserId);

    await note.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Note deleted successfully.",
      data: {
        noteId: note._id,
      },
    });
  } catch (error) {
    return next(error);
  }
};
