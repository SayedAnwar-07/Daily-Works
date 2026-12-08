import mongoose from "mongoose";
import { getAuth } from "@clerk/express";

import Note from "../models/note.model.js";

import {
  createNoteSchema,
  updateNoteSchema,
  noteQuerySchema,
} from "../validators/note.validator.js";

const createHttpError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getClerkUserId = (req) => {
  const { userId } = getAuth(req);

  if (!userId) {
    throw createHttpError("Authentication required. Please sign in.", 401);
  }

  return userId;
};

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

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// CREATE NOTE
export const createNote = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const payload = parseRequest(createNoteSchema(clerkUserId), req.body);

    const note = await Note.create({
      content: payload.content,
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

// GET ALL NOTES
export const getNotes = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const query = parseRequest(noteQuerySchema, req.query);

    const filter = { clerkUserId };

    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), "i");

      filter.content = regex;
    }

    const skip = (query.page - 1) * query.limit;

    const direction = query.sortOrder === "asc" ? 1 : -1;

    const sort = {
      [query.sortBy]: direction,
      _id: direction,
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

// GET SINGLE NOTE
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

// UPDATE NOTE
export const updateNote = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const payload = parseRequest(updateNoteSchema(clerkUserId), req.body);

    const note = await findOwnedNote(req.params.noteId, clerkUserId);

    note.content = payload.content;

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

// DELETE NOTE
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
