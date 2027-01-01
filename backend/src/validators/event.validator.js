import { z } from "zod";

const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{8})$/;

export const createEventSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Event title is required")
      .max(255, "Title cannot exceed 255 characters"),
    description: z.string().trim().optional().nullable(),
    startTime: z
      .string()
      .datetime({ message: "startTime must be a valid ISO datetime string" }),
    endTime: z
      .string()
      .datetime({ message: "endTime must be a valid ISO datetime string" }),
    isAllDay: z.boolean().default(false),
    color: z
      .string()
      .regex(hexColorRegex, "Invalid hex color format (e.g. #4F46E5)")
      .default("#4F46E5"),
  })
  .refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: "endTime must be strictly after startTime",
    path: ["endTime"],
  });

export const updateEventSchema = createEventSchema.partial().refine(
  (data) => {
    if (data.startTime && data.endTime) {
      return new Date(data.endTime) > new Date(data.startTime);
    }
    return true;
  },
  {
    message: "endTime must be strictly after startTime",
    path: ["endTime"],
  }
);