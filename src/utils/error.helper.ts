import { z } from "zod";

export function formatZodError(error: z.ZodError) {
  return {
    success: false,
    message: "Validation Error",
    errors: error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    })),
  };
}

export function createInternalServerError() {
  return {
    success: false,
    message: "Internal Server Error",
  };
}
