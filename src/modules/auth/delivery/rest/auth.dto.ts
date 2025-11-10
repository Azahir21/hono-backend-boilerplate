import { z } from "zod";
import { PublicUserSchema, UserSchema } from "../../../../shared/entities/user.schema";

export const registerSchema = z.object({
  username: z.string().min(3).max(50),
  email: z.string().email(),
  password: z.string().min(6),
});

export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const AuthResponseSchema = z.object({
  token: z.string(),
  user: PublicUserSchema,
});

export { UserSchema };
