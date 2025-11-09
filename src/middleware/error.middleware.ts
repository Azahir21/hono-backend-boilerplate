import type { MiddlewareHandler, Context } from "hono";
import { ZodError, type ZodIssue } from "zod";
import type { Env } from "../context";

export const errorMiddleware: MiddlewareHandler<Env> = async (c: Context<Env>, next) => {
  try {
    await next();
  } catch (err: any) {
    const logger = c.get("logger");
    const method = c.req.method;
    const path = c.req.path;
    
    // Log detailed error information
    logger.error(`❌ Error in ${method} ${path}:`, err);

    if (err instanceof ZodError) {
      const zodError = err as ZodError;
      logger.warn(`Validation error on ${method} ${path}`, {
        errors: zodError.issues.map((e: ZodIssue) => ({
          path: e.path.join("."),
          message: e.message,
        })),
      });
      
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

    // Log the full error for debugging
    if (err.stack) {
      logger.error("Stack trace:", err.stack);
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
