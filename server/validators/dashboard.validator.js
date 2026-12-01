import { z } from "zod";

// Convert incoming date values into JavaScript Date objects
const queryDateSchema = z.preprocess(
  (value) => {
    if (value instanceof Date) {
      return value.toISOString();
    }

    return value;
  },
  z
    .string()
    .trim()
    .min(1, "Date is required.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date format.")
    .transform((value) => new Date(value)),
);

export const dashboardQuerySchema = z
  .object({
    from: queryDateSchema,
    to: queryDateSchema,
  })
  .refine((data) => data.from <= data.to, {
    message: "Start date must be before end date.",
    path: ["to"],
  });
