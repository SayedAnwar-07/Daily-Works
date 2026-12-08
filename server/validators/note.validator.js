import { z } from "zod";

import {
  sanitizeNoteContent,
  validateNoteContent,
} from "../utils/noteContent.js";

export const createNoteContentSchema = (clerkUserId) =>
  z
    .string()
    .max(30000, "Note HTML is too large.")
    .transform((html) => sanitizeNoteContent(html, clerkUserId))
    .superRefine((html, ctx) => {
      const message = validateNoteContent(html);

      if (message) {
        ctx.addIssue({
          code: "custom",
          message,
        });
      }
    });

export const createNoteSchema = (clerkUserId) =>
  z
    .object({
      content: createNoteContentSchema(clerkUserId),
    })
    .strict();

export const updateNoteSchema = (clerkUserId) =>
  z
    .object({
      content: createNoteContentSchema(clerkUserId).optional(),
    })
    .strict()
    .refine((data) => data.content !== undefined, {
      message: "Provide content to update.",
    });

export const noteQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  sortBy: z.enum(["createdAt", "updatedAt"]).default("updatedAt"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
