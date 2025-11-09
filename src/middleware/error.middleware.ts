import type { MiddlewareHandler, Context } from "hono";
import { ZodError, type ZodIssue } from "zod";
import type { Env } from "../context";

export const errorMiddleware: MiddlewareHandler<Env> = async (c: Context<Env>, next) => {
  try {
    await next();
  } catch (err: any) {
    const logger = c.get("logger");
    logger.error("An error occurred:", err);

    if (err instanceof ZodError) {
      const zodError = err as ZodError; 
      return c.json(
        {
          success: false,
          message: "Validation failed",
          errors: zodError.issues.map((e: ZodIssue) => ({
            path: e.path.join("."),
            message: e.message,
          })),
        },
        400
      );
    }

    return c.json(
      {
        success: false,
        message: err.message || "Internal Server Error",
      },
      err.status || 500
    );
  }
};
