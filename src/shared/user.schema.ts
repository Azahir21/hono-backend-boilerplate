import { z } from "zod";

export const UserSchema = z.object({
  id: z.number().int(),
  username: z.string(),
  email: z.string().email(),
  password: z.string(),
  role: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deletedAt: z.string().datetime().nullable().optional(),
});

export const PublicUserSchema = UserSchema.omit({
  password: true,
  deletedAt: true,
});

export type PublicUser = z.infer<typeof PublicUserSchema>;