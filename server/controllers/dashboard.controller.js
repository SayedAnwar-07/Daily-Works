import { getAuth } from "@clerk/express";

import Task from "../models/task.model.js";

import { dashboardQuerySchema } from "../validators/dashboard.validator.js";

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

// --------------------------------------------------
// GET DASHBOARD SUMMARY
// GET /api/dashboard/summary
// --------------------------------------------------

export const getDashboardSummary = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const { from, to } = parseRequest(dashboardQuerySchema, req.query);

    const now = new Date();

    // Tasks scheduled within the selected period
    const taskFilter = {
      clerkUserId,
      scheduledAt: {
        $gte: from,
        $lte: to,
      },
    };

    // Find working sessions overlapping the selected period
    const sessionFilter = {
      clerkUserId,
      sessions: {
        $elemMatch: {
          startedAt: { $lt: to },
          $or: [{ endedAt: null }, { endedAt: { $gt: from } }],
        },
      },
    };

    // Fetch task statistics and working sessions together
    const [statusCounts, sessionTasks] = await Promise.all([
      Task.aggregate([
        {
          $match: taskFilter,
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Task.find(sessionFilter).select("sessions").lean(),
    ]);

    // Initialize status counts
    const tasksByStatus = {
      scheduled: 0,
      running: 0,
      paused: 0,
      delayed: 0,
      completed: 0,
    };

    statusCounts.forEach(({ _id, count }) => {
      if (Object.hasOwn(tasksByStatus, _id)) {
        tasksByStatus[_id] = count;
      }
    });

    // Calculate total tasks
    const totalTasks = Object.values(tasksByStatus).reduce(
      (total, count) => total + count,
      0,
    );

    // Calculate pending tasks
    const pendingTasks =
      tasksByStatus.scheduled + tasksByStatus.paused + tasksByStatus.delayed;

    // Calculate completion percentage
    const completionRate = totalTasks
      ? Number(((tasksByStatus.completed / totalTasks) * 100).toFixed(2))
      : 0;

    // Calculate actual working duration
    // Only the portion overlapping the requested period counts.
    let totalWorkingSeconds = 0;

    for (const task of sessionTasks) {
      for (const session of task.sessions || []) {
        const sessionStart = new Date(session.startedAt).getTime();

        // An unfinished session is considered active until now.
        const sessionEnd = session.endedAt
          ? new Date(session.endedAt).getTime()
          : now.getTime();

        const overlapStart = Math.max(sessionStart, from.getTime());

        const overlapEnd = Math.min(sessionEnd, to.getTime(), now.getTime());

        if (overlapEnd > overlapStart) {
          totalWorkingSeconds += Math.floor((overlapEnd - overlapStart) / 1000);
        }
      }
    }

    // Format working duration
    const totalWorkingMinutes = Math.floor(totalWorkingSeconds / 60);

    const workingHours = Math.floor(totalWorkingMinutes / 60);

    const workingMinutes = totalWorkingMinutes % 60;

    return res.status(200).json({
      success: true,
      message: "Dashboard summary retrieved successfully.",

      data: {
        period: {
          from,
          to,
        },

        overview: {
          totalTasks,
          completedTasks: tasksByStatus.completed,
          pendingTasks,
          runningTasks: tasksByStatus.running,
          pausedTasks: tasksByStatus.paused,
          delayedTasks: tasksByStatus.delayed,
          scheduledTasks: tasksByStatus.scheduled,
          completionRate,
        },

        productivity: {
          totalWorkingSeconds,
          totalWorkingMinutes,
          workingHours,
          workingMinutes,
        },

        tasksByStatus,
      },
    });
  } catch (error) {
    return next(error);
  }
};
