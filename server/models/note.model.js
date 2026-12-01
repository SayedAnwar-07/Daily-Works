import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    // Note owner
    clerkUserId: {
      type: String,
      required: true,
      immutable: true,
      index: true,
    },

    // Note title (optional)
    title: {
      type: String,
      trim: true,
      default: "",
      maxlength: 150,
    },

    // Note content
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Efficient user-specific note queries
noteSchema.index({
  clerkUserId: 1,
  updatedAt: -1,
});

noteSchema.index({
  clerkUserId: 1,
  createdAt: -1,
});

const Note = mongoose.models.Note || mongoose.model("Note", noteSchema);

export default Note;
