import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      immutable: true,
      index: true,
    },

    // Sanitised rich-text HTML
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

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
