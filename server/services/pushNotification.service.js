import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const webpush = require("web-push");

import PushSubscription from "../models/pushSubscription.model.js";

// Configure VAPID authentication
webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY,
);

// --------------------------------------------------
// SEND PUSH NOTIFICATION
// --------------------------------------------------

export const sendPushNotification = async ({
  clerkUserId,
  taskId,
  title,
  body,
  alarmType,
  minutesBefore,
}) => {
  if (
    !process.env.VAPID_SUBJECT ||
    !process.env.VAPID_PUBLIC_KEY ||
    !process.env.VAPID_PRIVATE_KEY
  ) {
    throw new Error("VAPID environment variables are missing.");
  }

  const subscriptions = await PushSubscription.find({
    clerkUserId,
  });

  if (!subscriptions.length) {
    throw new Error("No push subscriptions found for this user.");
  }

  const payload = JSON.stringify({
    title,
    body,
    taskId,
    alarmType,
    minutesBefore,
    url: "/",
  });

  const results = await Promise.allSettled(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: subscription.keys,
          },
          payload,
        );

        await PushSubscription.updateOne(
          { _id: subscription._id },
          { $set: { lastUsedAt: new Date() } },
        );

        return true;
      } catch (error) {
        // Remove expired or invalid subscriptions
        if (error.statusCode === 404 || error.statusCode === 410) {
          await PushSubscription.deleteOne({
            _id: subscription._id,
          });

          return false;
        }

        throw error;
      }
    }),
  );

  const successful = results.filter(
    (result) => result.status === "fulfilled" && result.value === true,
  ).length;

  const failed = results.filter((result) => result.status === "rejected");

  if (successful === 0 && failed.length > 0) {
    throw new Error("Failed to deliver push notification.");
  }

  if (successful === 0) {
    throw new Error("No active push subscriptions available.");
  }

  return {
    success: true,
    delivered: successful,
    failed: failed.length,
  };
};
