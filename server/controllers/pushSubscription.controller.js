import { getAuth } from "@clerk/express";

import PushSubscription from "../models/pushSubscription.model.js";

const createHttpError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getClerkUserId = (req) => {
  const { userId } = getAuth(req);

  if (!userId) {
    throw createHttpError("Authentication required.", 401);
  }

  return userId;
};

// --------------------------------------------------
// SAVE / UPDATE PUSH SUBSCRIPTION
// POST /api/push-subscriptions
// --------------------------------------------------

export const savePushSubscription = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const { subscription, deviceInfo } = req.body;

    if (
      !subscription ||
      typeof subscription.endpoint !== "string" ||
      !subscription.endpoint.startsWith("https://") ||
      typeof subscription.keys?.p256dh !== "string" ||
      typeof subscription.keys?.auth !== "string"
    ) {
      throw createHttpError("Invalid push subscription data.", 400);
    }

    const expirationTime = subscription.expirationTime
      ? new Date(subscription.expirationTime)
      : null;

    if (expirationTime && Number.isNaN(expirationTime.getTime())) {
      throw createHttpError("Invalid subscription expiration time.", 400);
    }

    const savedSubscription = await PushSubscription.findOneAndUpdate(
      {
        endpoint: subscription.endpoint,
      },
      {
        $set: {
          clerkUserId,
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.keys.p256dh,
            auth: subscription.keys.auth,
          },
          expirationTime,
          deviceInfo:
            typeof deviceInfo === "string" ? deviceInfo.slice(0, 200) : "",
          userAgent: req.get("user-agent") || "",
          lastUsedAt: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Push subscription saved successfully.",
      data: {
        subscription: {
          id: savedSubscription._id,
          deviceInfo: savedSubscription.deviceInfo,
        },
      },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// GET MY PUSH SUBSCRIPTIONS
// GET /api/push-subscriptions
// --------------------------------------------------

export const getPushSubscriptions = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const subscriptions = await PushSubscription.find({
      clerkUserId,
    })
      .select("-keys")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      message: "Push subscriptions retrieved successfully.",
      data: {
        subscriptions,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// --------------------------------------------------
// DELETE PUSH SUBSCRIPTION
// DELETE /api/push-subscriptions
// --------------------------------------------------

export const deletePushSubscription = async (req, res, next) => {
  try {
    const clerkUserId = getClerkUserId(req);

    const { endpoint } = req.body;

    if (typeof endpoint !== "string" || !endpoint.startsWith("https://")) {
      throw createHttpError("Valid subscription endpoint is required.", 400);
    }

    const deletedSubscription = await PushSubscription.findOneAndDelete({
      clerkUserId,
      endpoint,
    });

    if (!deletedSubscription) {
      throw createHttpError("Push subscription not found.", 404);
    }

    return res.status(200).json({
      success: true,
      message: "Push subscription removed successfully.",
    });
  } catch (error) {
    return next(error);
  }
};
