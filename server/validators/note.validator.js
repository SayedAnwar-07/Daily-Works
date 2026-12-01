import { z } from "zod";

// Create Note Validation
export const createNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .max(150, "Title cannot exceed 150 characters.")
    .optional()
    .default(""),

  content: z
    .string()
    .trim()
    .min(1, "Note content is required.")
    .max(10000, "Note cannot exceed 10000 characters."),
});

// Update Note Validation
export const updateNoteSchema = z
  .object({
    title: z
      .string()
      .trim()
      .max(150, "Title cannot exceed 150 characters.")
      .optional(),

    content: z
      .string()
      .trim()
      .min(1, "Note content cannot be empty.")
      .max(10000, "Note cannot exceed 10000 characters.")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

// Get Notes Query Validation
export const noteQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  sortBy: z.enum(["createdAt", "updatedAt", "title"]).default("updatedAt"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
