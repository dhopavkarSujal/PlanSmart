import { z } from "zod";

export const syncUserSchema = z.object({
  clerkUserId: z.string().min(1, "Clerk User ID is required").max(255),
  email: z.string().trim().toLowerCase().email("Invalid email address").max(255),
  name: z.string().trim().max(150, "Name cannot exceed 150 characters").optional().nullable(),
  avatarUrl: z.string().url("Invalid avatar URL").optional().nullable(),
});