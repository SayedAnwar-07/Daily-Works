import mongoose from "mongoose";

const taskSessionSchema = new mongoose.Schema(
  {
    startedAt: {
      type: Date,
      required: true,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    durationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    _id: false,
  },
);

// Independent alarm settings
const alarmSettingsSchema = new mongoose.Schema(
  {
    tenMinutes: {
      enabled: {
        type: Boolean,
        default: true,
      },
      sentAt: {
        type: Date,
        default: null,
      },
    },

    fiveMinutes: {
      enabled: {
        type: Boolean,
        default: true,
      },
      sentAt: {
        type: Date,
        default: null,
      },
    },
  },
  {
    _id: false,
  },
);

const taskSchema = new mongoose.Schema(
  {
    // Task owner
    clerkUserId: {
      type: String,
      required: true,
      immutable: true,
      index: true,
    },

    // Task information
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    // Task schedule
    scheduledAt: {
      type: Date,
      default: null,
    },

    delayedUntil: {
      type: Date,
      default: null,
    },

    // Task status
    status: {
      type: String,
      enum: ["scheduled", "running", "paused", "delayed", "completed"],
      default: "scheduled",
    },

    // Working time tracking
    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    sessions: {
      type: [taskSessionSchema],
      default: [],
    },

    totalDurationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    // New independent alarm settings
    alarmSettings: {
      type: alarmSettingsSchema,
      default: () => ({}),
    },

    // Legacy reminder fields (backward compatibility)
    reminderEnabled: {
      type: Boolean,
      default: true,
    },

    remindBeforeMinutes: {
      type: Number,
      default: 5,
      min: 1,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Database indexes
taskSchema.index({
  clerkUserId: 1,
  scheduledAt: 1,
});

taskSchema.index({
  clerkUserId: 1,
  status: 1,
  createdAt: -1,
});

const Task = mongoose.models.Task || mongoose.model("Task", taskSchema);

export default Task;
