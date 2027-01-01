import { z } from "zod";

export const createInspireSchema = z.object({
  quote: z
    .string()
    .trim()
    .min(1, "Quote text is required"),
  author: z
    .string()
    .trim()
    .max(150, "Author name cannot exceed 150 characters")
    .default("Unknown"),
  goalText: z.string().trim().optional().nullable(),
});

export const updateInspireSchema = createInspireSchema.partial();