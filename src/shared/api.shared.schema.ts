import { z } from "zod";

export const ErrorResponseSchema = z.object({
  success: z.boolean().default(false),
  message: z.string(),
  errors: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
});

export const StandardSuccessResponseSchema = z.object({
  success: z.boolean().default(true),
  message: z.string(),
  data: z.any().optional(),
});
