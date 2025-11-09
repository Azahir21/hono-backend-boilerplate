import { z } from "zod";

export const TaskSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  description: z.string().nullable().optional(),
  status: z.enum(["todo", "in-progress", "done"]),
  userId: z.number().int(),
  createdAt: z.date().transform((val) => val.toISOString()),
  updatedAt: z.date().transform((val) => val.toISOString()),
});
