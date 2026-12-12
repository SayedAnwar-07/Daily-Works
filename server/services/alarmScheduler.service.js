import Task from "../models/task.model.js";

const DEFAULT_INTERVAL = 15 * 1000;

const ALARMS = [
  {
    key: "tenMinutes",
    minutesBefore: 10,
  },
  {
    key: "fiveMinutes",
    minutesBefore: 5,
  },
];

let schedulerInterval = null;
let isChecking = false;

const processTaskAlarm = async (task, alarm, sendNotification) => {
  const now = new Date();

  const scheduledTime =
    task.status === "delayed" && task.delayedUntil
      ? new Date(task.delayedUntil)
      : task.scheduledAt
        ? new Date(task.scheduledAt)
        : null;

  if (!scheduledTime || scheduledTime <= now) return;

  const triggerTime = new Date(
    scheduledTime.getTime() - alarm.minutesBefore * 60 * 1000,
  );

  if (now < triggerTime) return;

  const alarmSettings = task.alarmSettings?.[alarm.key];

  // Skip disabled alarms
  if (alarmSettings?.enabled === false) return;

  // Skip already sent alarms
  if (alarmSettings?.sentAt) return;

  // Atomically claim this alarm to prevent duplicate notifications
  const claimedTask = await Task.findOneAndUpdate(
    {
      _id: task._id,
      status: { $in: ["scheduled", "delayed"] },
      [`alarmSettings.${alarm.key}.sentAt`]: null,
      $or: [
        { [`alarmSettings.${alarm.key}.enabled`]: true },
        { [`alarmSettings.${alarm.key}.enabled`]: { $exists: false } },
      ],
    },
    {
      $set: {
        [`alarmSettings.${alarm.key}.sentAt`]: now,
      },
    },
    {
      new: true,
    },
  );

  if (!claimedTask) return;

  try {
    await sendNotification({
      clerkUserId: task.clerkUserId,
      taskId: task._id.toString(),
      title: `Upcoming Task: ${task.title}`,
      body: `Your task starts in ${alarm.minutesBefore} minutes.`,
      alarmType: alarm.key,
      minutesBefore: alarm.minutesBefore,
    });
  } catch (error) {
    // Allow retry if notification delivery fails
    await Task.updateOne(
      {
        _id: task._id,
        [`alarmSettings.${alarm.key}.sentAt`]: now,
      },
      {
        $set: {
          [`alarmSettings.${alarm.key}.sentAt`]: null,
        },
      },
    );

    console.error(
      `Failed to send ${alarm.key} notification for task ${task._id}:`,
      error.message,
    );
  }
};

export const checkScheduledAlarms = async (sendNotification) => {
  if (isChecking) return;

  if (typeof sendNotification !== "function") {
    throw new Error("A valid sendNotification function is required.");
  }

  isChecking = true;

  try {
    const now = new Date();
    const reminderWindowEnd = new Date(now.getTime() + 10 * 60 * 1000);

    const tasks = await Task.find({
      status: { $in: ["scheduled", "delayed"] },
      $or: [
        {
          scheduledAt: {
            $gt: now,
            $lte: reminderWindowEnd,
          },
        },
        {
          delayedUntil: {
            $gt: now,
            $lte: reminderWindowEnd,
          },
        },
      ],
    }).lean();

    for (const task of tasks) {
      for (const alarm of ALARMS) {
        await processTaskAlarm(task, alarm, sendNotification);
      }
    }
  } catch (error) {
    console.error("Alarm scheduler error:", error.message);
    throw error;
  } finally {
    isChecking = false;
  }
};

export const startAlarmScheduler = ({
  sendNotification,
  intervalMs = DEFAULT_INTERVAL,
}) => {
  if (schedulerInterval) {
    console.log("Alarm scheduler is already running.");
    return;
  }

  if (typeof sendNotification !== "function") {
    throw new Error("A valid sendNotification function is required.");
  }

  console.log("Alarm scheduler started.");

  checkScheduledAlarms(sendNotification).catch((error) => {
    console.error("Initial alarm check failed:", error.message);
  });

  schedulerInterval = setInterval(() => {
    checkScheduledAlarms(sendNotification).catch((error) => {
      console.error("Scheduled alarm check failed:", error.message);
    });
  }, intervalMs);
};

export const stopAlarmScheduler = () => {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("Alarm scheduler stopped.");
  }
};
