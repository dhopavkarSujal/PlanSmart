import { z } from "zod";

export const createNoteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Note title is required")
    .max(255, "Title cannot exceed 255 characters"),
  content: z.string().default(""),
  isPinned: z.boolean().default(false),
});

export const updateNoteSchema = createNoteSchema.partial();