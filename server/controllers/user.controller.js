import { clerkClient, getAuth } from "@clerk/express";
import User from "../models/user.model.js";

// ============================================
// REGISTER USER
// ============================================

export const syncClerkUser = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const clerkUser = await clerkClient.users.getUser(userId);

    const primaryEmail =
      clerkUser.emailAddresses.find(
        (email) => email.id === clerkUser.primaryEmailAddressId,
      ) ??
      clerkUser.emailAddresses[0] ??
      null;

    if (!primaryEmail) {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    // Check existing MongoDB account
    const existingUser = await User.findOne({
      clerkUserId: userId,
    });

    if (existingUser) {
      return res.status(200).json({
        success: true,
        message: "Account already registered.",
        user: existingUser,
      });
    }

    // Create new MongoDB account
    const user = await User.create({
      clerkUserId: userId,
      email: primaryEmail.emailAddress.toLowerCase(),
      firstName: clerkUser.firstName ?? "",
      lastName: clerkUser.lastName ?? "",
      username: clerkUser.username ?? null,
      profileImage: clerkUser.imageUrl ?? null,
      phoneNumber: clerkUser.primaryPhoneNumber?.phoneNumber ?? null,
      emailVerified: primaryEmail.verification?.status === "verified",
      lastSyncedAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// GET CURRENT USER
// ============================================

export const getCurrentUser = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Only retrieve existing MongoDB users
    const user = await User.findOne({
      clerkUserId: userId,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not registered. Please register first.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    // Synchronize profile changes from Clerk
    const clerkUser = await clerkClient.users.getUser(userId);

    const primaryEmail =
      clerkUser.emailAddresses.find(
        (email) => email.id === clerkUser.primaryEmailAddressId,
      ) ??
      clerkUser.emailAddresses[0] ??
      null;

    user.email = primaryEmail?.emailAddress?.toLowerCase() ?? null;
    user.firstName = clerkUser.firstName ?? "";
    user.lastName = clerkUser.lastName ?? "";
    user.username = clerkUser.username ?? null;
    user.profileImage = clerkUser.imageUrl ?? null;
    user.phoneNumber = clerkUser.primaryPhoneNumber?.phoneNumber ?? null;
    user.emailVerified = primaryEmail?.verification?.status === "verified";
    user.lastSyncedAt = new Date();

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User profile retrieved successfully.",
      user,
    });
  } catch (error) {
    next(error);
  }
};
