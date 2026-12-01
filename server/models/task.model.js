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

const taskSchema = new mongoose.Schema(
  {
    // Task owner (Clerk User ID)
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

    // Reminder settings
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

// Efficient user-specific task queries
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
