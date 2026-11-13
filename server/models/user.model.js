import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Clerk unique user ID
    clerkUserId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
    },

    // Primary email from Clerk
    email: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
      index: true,
    },

    // User information
    firstName: {
      type: String,
      trim: true,
      default: "",
    },

    lastName: {
      type: String,
      trim: true,
      default: "",
    },

    username: {
      type: String,
      trim: true,
      default: null,
    },

    profileImage: {
      type: String,
      default: null,
    },

    phoneNumber: {
      type: String,
      default: null,
    },

    // Email verification status
    emailVerified: {
      type: Boolean,
      default: false,
    },

    // Application authorization role
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    // Account status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Last synchronization with Clerk
    lastSyncedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  },
);

// Virtual full name
userSchema.virtual("fullName").get(function () {
  return [this.firstName, this.lastName].filter(Boolean).join(" ");
});

const User = mongoose.model("User", userSchema);

export default User;
