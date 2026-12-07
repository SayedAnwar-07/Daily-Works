import { z } from "zod";

export const TASK_STATUSES = [
  "scheduled",
  "running",
  "paused",
  "delayed",
  "completed",
];

const nullableDate = z.preprocess(
  (value) => (value === "" ? null : value),
  z.coerce.date().nullable().optional(),
);

const optionalQueryDate = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.coerce.date().optional(),
);

// Independent alarm settings
const alarmSettingsSchema = z
  .object({
    tenMinutes: z
      .object({
        enabled: z.boolean().optional(),
      })
      .strict()
      .optional(),

    fiveMinutes: z
      .object({
        enabled: z.boolean().optional(),
      })
      .strict()
      .optional(),
  })
  .strict()
  .refine(
    (data) => data.tenMinutes !== undefined || data.fiveMinutes !== undefined,
    {
      message: "Provide at least one alarm setting.",
    },
  );

// Create task validation
export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required.").max(150),

  description: z.string().trim().max(2000).optional().default(""),

  scheduledAt: nullableDate,

  alarmSettings: alarmSettingsSchema.optional(),

  // Legacy reminder fields
  reminderEnabled: z.boolean().optional().default(true),

  remindBeforeMinutes: z.coerce
    .number()
    .int()
    .min(1)
    .max(1440)
    .optional()
    .default(5),
});

const editableSessionSchema = z
  .object({
    startedAt: z.coerce.date(),

    endedAt: z.preprocess(
      (value) => (value === "" || value === undefined ? null : value),
      z.coerce.date().nullable(),
    ),
  })
  .strict()
  .refine(
    (session) => !session.endedAt || session.endedAt >= session.startedAt,
    {
      message: "Session end time cannot be before start time.",
      path: ["endedAt"],
    },
  );

// Update task validation
export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(150).optional(),

    description: z.string().trim().max(2000).optional(),

    scheduledAt: nullableDate,

    delayedUntil: nullableDate,

    startedAt: nullableDate,

    completedAt: nullableDate,

    sessions: z.array(editableSessionSchema).max(500).optional(),

    alarmSettings: alarmSettingsSchema.optional(),

    // Legacy reminder fields
    reminderEnabled: z.boolean().optional(),

    remindBeforeMinutes: z.coerce.number().int().min(1).max(1440).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  })
  .refine(
    (data) =>
      !data.startedAt ||
      !data.completedAt ||
      data.completedAt >= data.startedAt,
    {
      message: "Completion time cannot be before start time.",
      path: ["completedAt"],
    },
  );

// Delay task validation
export const delayTaskSchema = z.object({
  delayedUntil: z.coerce.date(),
});

// Get tasks query validation
export const taskQuerySchema = z
  .object({
    status: z.enum(TASK_STATUSES).optional(),

    search: z.string().trim().max(100).optional(),

    from: optionalQueryDate,

    to: optionalQueryDate,

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(20),

    sortBy: z
      .enum(["createdAt", "updatedAt", "scheduledAt", "title"])
      .default("createdAt"),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .refine((data) => !data.from || !data.to || data.from <= data.to, {
    message: "The 'from' date must be earlier than or equal to the 'to' date.",
    path: ["to"],
  });

export const historyQuerySchema = z
  .object({
    from: optionalQueryDate,
    to: optionalQueryDate,

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .refine((data) => !data.from || !data.to || data.from <= data.to, {
    message: "Invalid date range.",
    path: ["to"],
  });
