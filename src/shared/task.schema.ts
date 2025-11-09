import { z } from "zod";

export const TaskSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  description: z.string().nullable().optional(),
  status: z.enum(["todo", "in-progress", "done"]),
  userId: z.number().int(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});