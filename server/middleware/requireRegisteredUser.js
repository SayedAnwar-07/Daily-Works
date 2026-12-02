import { getAuth } from "@clerk/express";
import User from "../models/user.model.js";

export const requireRegisteredUser = async (req, res, next) => {
  try {
    const { userId } = getAuth(req);

    const user = await User.findOne({
      clerkUserId: userId,
      isActive: true,
    }).select("_id role");

    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Registered account required.",
      });
    }

    req.dbUser = user;

    next();
  } catch (error) {
    next(error);
  }
};
