import mongoose from "mongoose";

const pushSubscriptionSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      index: true,
    },

    endpoint: {
      type: String,
      required: true,
      unique: true,
    },

    keys: {
      p256dh: {
        type: String,
        required: true,
      },

      auth: {
        type: String,
        required: true,
      },
    },

    expirationTime: {
      type: Date,
      default: null,
    },

    deviceInfo: {
      type: String,
      default: "",
    },

    userAgent: {
      type: String,
      default: "",
    },

    lastUsedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

pushSubscriptionSchema.index({
  clerkUserId: 1,
  createdAt: -1,
});

const PushSubscription =
  mongoose.models.PushSubscription ||
  mongoose.model("PushSubscription", pushSubscriptionSchema);

export default PushSubscription;
