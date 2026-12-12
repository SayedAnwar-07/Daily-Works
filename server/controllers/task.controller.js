import mongoose from "mongoose";
import { getAuth } from "@clerk/express";

import Task from "../models/task.model.js";

import {
  createTaskSchema,
  updateTaskSchema,
  delayTaskSchema,
  taskQuerySchema,
  historyQuerySchema,
} from "../validators/task.validator.js";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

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

// Find task belonging to authenticated user only
const findOwnedTask = async (taskId, clerkUserId) => {
  if (!mongoose.isValidObjectId(taskId)) {
    throw createHttpError("Invalid task ID.", 400);
  }

  const task = await Task.findOne({
    _id: taskId,
    clerkUserId,
  });

  if (!task) {
    throw createHttpError("Task not found.", 404);
  }

  return task;
};

// Escape regular expression search input
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Close current active session and calculate duration
const closeActiveSession = (task, endedAt = new Date()) => {
  const activeSession = [...task.sessions]
    .reverse()
    .find((session) => !session.endedAt);

  if (!activeSession) {
    throw createHttpError("No active working session was found.", 409);
  }

  const durationSeconds = Math.max(
    0,
    Math.floor(
      (endedAt.getTime() - new Date(activeSession.startedAt).getTime()) / 1000,
    ),
  );

  activeSession.endedAt = endedAt;

  activeSession.durationSeconds = durationSeconds;

  task.totalDurationSeconds =
    (task.totalDurationSeconds || 0) + durationSeconds;
};

// --------------------------------------------------
// CREATE TASK
// POST /api/tasks
// --------------------------------------------------

export const createTask = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const payload = parseRequest(createTaskSchema, req.body);

    const task = await Task.create({
      ...payload,
      clerkUserId,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      data: { task },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// GET ALL MY TASKS
// GET /api/tasks
// --------------------------------------------------

export const getTasks = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const query = parseRequest(taskQuerySchema, req.query);

    const filter = { clerkUserId };

    if (query.status) {
      filter.status = query.status;
    }

    if (query.search) {
      const searchRegex = new RegExp(escapeRegex(query.search), "i");

      filter.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    if (query.from || query.to) {
      filter.scheduledAt = {};

      if (query.from) {
        filter.scheduledAt.$gte = query.from;
      }

      if (query.to) {
        filter.scheduledAt.$lte = query.to;
      }
    }

    const skip = (query.page - 1) * query.limit;

    const sortDirection = query.sortOrder === "asc" ? 1 : -1;

    const sort = {
      [query.sortBy]: sortDirection,
      _id: sortDirection,
    };

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sort).skip(skip).limit(query.limit).lean(),

      Task.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Tasks retrieved successfully.",
      data: { tasks },

      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
        hasNextPage: skip + tasks.length < total,
        hasPreviousPage: query.page > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// GET SINGLE TASK
// GET /api/tasks/:taskId
// --------------------------------------------------

export const getTaskById = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const task = await findOwnedTask(req.params.taskId, clerkUserId);

    return res.status(200).json({
      success: true,
      message: "Task retrieved successfully.",
      data: { task },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// UPDATE TASK
// PATCH /api/tasks/:taskId
// --------------------------------------------------

/** Update task information, dates and working sessions. */
export const updateTask = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);
    const payload = parseRequest(updateTaskSchema, req.body);

    const task = await findOwnedTask(req.params.taskId, clerkUserId);

    // Recalculate durations if sessions are edited.
    if (payload.sessions !== undefined) {
      const sessions = payload.sessions.map((session) => {
        const startedAt = new Date(session.startedAt);

        const endedAt = session.endedAt ? new Date(session.endedAt) : null;

        const durationSeconds = endedAt
          ? Math.floor((endedAt.getTime() - startedAt.getTime()) / 1000)
          : 0;

        return {
          startedAt,
          endedAt,
          durationSeconds,
        };
      });

      // Sort sessions chronologically.
      sessions.sort((a, b) => a.startedAt - b.startedAt);

      // Prevent overlapping sessions.
      for (let i = 1; i < sessions.length; i++) {
        const previous = sessions[i - 1];
        const current = sessions[i];

        if (!previous.endedAt || current.startedAt < previous.endedAt) {
          throw createHttpError("Working sessions cannot overlap.", 400);
        }
      }

      const activeSessions = sessions.filter((session) => !session.endedAt);

      // A running task must have exactly one active session.
      if (task.status === "running" && activeSessions.length !== 1) {
        throw createHttpError(
          "A running task must have exactly one active session.",
          400,
        );
      }

      // Other statuses cannot have an active session.
      if (task.status !== "running" && activeSessions.length > 0) {
        throw createHttpError(
          "Only running tasks can have an active session.",
          400,
        );
      }

      payload.sessions = sessions;

      // Calculate total duration from all closed sessions.
      payload.totalDurationSeconds = sessions.reduce(
        (total, session) => total + session.durationSeconds,
        0,
      );

      // If startedAt was not supplied, derive it from sessions.
      if (payload.startedAt === undefined && sessions.length > 0) {
        payload.startedAt = sessions[0].startedAt;
      }
    }

    const nextStartedAt =
      payload.startedAt !== undefined ? payload.startedAt : task.startedAt;

    const nextCompletedAt =
      payload.completedAt !== undefined
        ? payload.completedAt
        : task.completedAt;

    const nextDelayedUntil =
      payload.delayedUntil !== undefined
        ? payload.delayedUntil
        : task.delayedUntil;

    // Validate task lifecycle consistency.
    if (nextStartedAt && nextCompletedAt && nextCompletedAt < nextStartedAt) {
      throw createHttpError(
        "Completion time cannot be before start time.",
        400,
      );
    }

    if (task.status === "running" && !nextStartedAt) {
      throw createHttpError("A running task must have a start time.", 400);
    }

    if (task.status === "completed" && !nextCompletedAt) {
      throw createHttpError(
        "A completed task must have a completion time.",
        400,
      );
    }

    if (task.status !== "completed" && nextCompletedAt) {
      throw createHttpError(
        "Only completed tasks can have a completion time.",
        400,
      );
    }

    if (task.status === "delayed" && !nextDelayedUntil) {
      throw createHttpError("A delayed task must have a delay time.", 400);
    }

    // ----------------------------

    // Merge alarm settings without overwriting the other alarm.
    if (payload.alarmSettings) {
      const currentAlarms = task.alarmSettings?.toObject?.() || {};

      const updatedAlarms = {
        tenMinutes: {
          enabled: currentAlarms.tenMinutes?.enabled ?? true,
          sentAt: currentAlarms.tenMinutes?.sentAt ?? null,
        },
        fiveMinutes: {
          enabled: currentAlarms.fiveMinutes?.enabled ?? true,
          sentAt: currentAlarms.fiveMinutes?.sentAt ?? null,
        },
      };

      for (const alarmName of ["tenMinutes", "fiveMinutes"]) {
        const incomingAlarm = payload.alarmSettings[alarmName];

        if (incomingAlarm?.enabled !== undefined) {
          const enabledChanged =
            updatedAlarms[alarmName].enabled !== incomingAlarm.enabled;

          updatedAlarms[alarmName].enabled = incomingAlarm.enabled;

          if (enabledChanged) {
            updatedAlarms[alarmName].sentAt = null;
          }
        }
      }

      payload.alarmSettings = updatedAlarms;
    }

    // Reset alarm delivery status when scheduled time changes.
    if (payload.scheduledAt !== undefined) {
      const oldTime = task.scheduledAt
        ? new Date(task.scheduledAt).getTime()
        : null;

      const newTime = payload.scheduledAt
        ? new Date(payload.scheduledAt).getTime()
        : null;

      if (oldTime !== newTime) {
        const alarms = payload.alarmSettings || task.alarmSettings;

        if (alarms) {
          alarms.tenMinutes.sentAt = null;
          alarms.fiveMinutes.sentAt = null;
        }
      }
    }

    // Update all permitted fields.
    Object.assign(task, payload);

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      data: { task },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// DELETE TASK
// DELETE /api/tasks/:taskId
// --------------------------------------------------
export const deleteTask = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const task = await findOwnedTask(req.params.taskId, clerkUserId);

    await task.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
      data: {
        taskId: task._id,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// START / RESUME TASK
// PATCH /api/tasks/:taskId/start
// --------------------------------------------------

export const startTask = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const task = await findOwnedTask(req.params.taskId, clerkUserId);

    if (task.status === "running") {
      throw createHttpError("This task is already running.", 409);
    }

    if (task.status === "completed") {
      throw createHttpError("Completed tasks cannot be restarted.", 409);
    }

    const now = new Date();

    if (
      task.status === "delayed" &&
      task.delayedUntil &&
      task.delayedUntil > now
    ) {
      throw createHttpError("This task is still delayed.", 409);
    }

    // Preserve the first start time
    if (!task.startedAt) {
      task.startedAt = now;
    }

    // Start a new working session
    task.sessions.push({
      startedAt: now,
      endedAt: null,
      durationSeconds: 0,
    });

    task.status = "running";
    task.delayedUntil = null;

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task started successfully.",
      data: { task },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// PAUSE TASK
// PATCH /api/tasks/:taskId/pause
// --------------------------------------------------

export const pauseTask = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const task = await findOwnedTask(req.params.taskId, clerkUserId);

    if (task.status !== "running") {
      throw createHttpError("Only a running task can be paused.", 409);
    }

    closeActiveSession(task);

    task.status = "paused";

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task paused successfully.",
      data: { task },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// DELAY TASK
// PATCH /api/tasks/:taskId/delay
// --------------------------------------------------

export const delayTask = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const { delayedUntil } = parseRequest(delayTaskSchema, req.body);

    const task = await findOwnedTask(req.params.taskId, clerkUserId);

    if (task.status === "completed") {
      throw createHttpError("Completed tasks cannot be delayed.", 409);
    }

    if (delayedUntil <= new Date()) {
      throw createHttpError("Delay time must be in the future.", 400);
    }

    // Save active working time before delaying
    if (task.status === "running") {
      closeActiveSession(task);
    }

    task.status = "delayed";
    task.delayedUntil = delayedUntil;

    // A new delayed time is a new reminder schedule.
    if (task.alarmSettings) {
      task.alarmSettings.tenMinutes.sentAt = null;
      task.alarmSettings.fiveMinutes.sentAt = null;
    }

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task delayed successfully.",
      data: { task },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// COMPLETE TASK
// PATCH /api/tasks/:taskId/complete
// --------------------------------------------------

export const completeTask = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const task = await findOwnedTask(req.params.taskId, clerkUserId);

    if (task.status === "completed") {
      throw createHttpError("This task is already completed.", 409);
    }

    // Close active session before completion
    if (task.status === "running") {
      closeActiveSession(task);
    }

    task.status = "completed";
    task.completedAt = new Date();
    task.delayedUntil = null;

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task completed successfully.",
      data: { task },
    });
  } catch (error) {
    return next(error);
  }
};

export const getTaskHistory = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const query = parseRequest(historyQuerySchema, req.query);

    const filter = {
      clerkUserId,
      status: "completed",
    };

    if (query.from || query.to) {
      filter.completedAt = {};

      if (query.from) {
        filter.completedAt.$gte = query.from;
      }

      if (query.to) {
        filter.completedAt.$lte = query.to;
      }
    }

    const skip = (query.page - 1) * query.limit;

    const [history, total] = await Promise.all([
      Task.find(filter)
        .sort({ completedAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),

      Task.countDocuments(filter),
    ]);

    const totalWorkingSeconds = history.reduce(
      (total, task) => total + (task.totalDurationSeconds || 0),
      0,
    );

    return res.status(200).json({
      success: true,
      message: "Task history retrieved successfully.",

      data: {
        history,
        summary: {
          completedTasks: total,
          totalWorkingSeconds,
        },
      },

      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(total / query.limit),
      },
    });
  } catch (error) {
    return next(error);
  }
};
