import { clerkClient, getAuth } from "@clerk/express";

import User from "../models/user.model.js";

/**
 * Synchronize authenticated Clerk user with MongoDB.
 *
 * - Retrieve user information from Clerk.
 * - Create a MongoDB user if it does not exist.
 * - Update existing MongoDB user information.
 */
export const syncClerkUser = async (req, res, next) => {
  try {
    // Get authenticated Clerk user ID
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Retrieve complete user information from Clerk
    const clerkUser = await clerkClient.users.getUser(userId);

    // Find primary email address
    const primaryEmail =
      clerkUser.emailAddresses.find(
        (email) => email.id === clerkUser.primaryEmailAddressId,
      ) ??
      clerkUser.emailAddresses[0] ??
      null;

    // Prepare user information for MongoDB
    const userData = {
      email: primaryEmail?.emailAddress?.toLowerCase() ?? null,

      firstName: clerkUser.firstName ?? "",

      lastName: clerkUser.lastName ?? "",

      username: clerkUser.username ?? null,

      profileImage: clerkUser.imageUrl ?? null,

      phoneNumber: clerkUser.primaryPhoneNumber?.phoneNumber ?? null,

      emailVerified: primaryEmail?.verification?.status === "verified",

      lastSyncedAt: new Date(),
    };

    // Create or update MongoDB user
    const user = await User.findOneAndUpdate(
      { clerkUserId: userId },
      {
        $set: userData,
        $setOnInsert: {
          clerkUserId: userId,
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
      message: "User synchronized successfully.",
      user: {
        id: user._id,
        clerkUserId: user.clerkUserId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        profileImage: user.profileImage,
        phoneNumber: user.phoneNumber,
        emailVerified: user.emailVerified,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get currently authenticated user's MongoDB profile.
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Find user in MongoDB using Clerk ID
    const user = await User.findOne({
      clerkUserId: userId,
    })
      .select(
        "clerkUserId email firstName lastName username profileImage phoneNumber emailVerified role isActive createdAt updatedAt",
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found. Please sync your account.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is currently inactive.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile retrieved successfully.",
      user,
    });
  } catch (error) {
    next(error);
  }
};
