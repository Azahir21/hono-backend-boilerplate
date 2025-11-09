import type { MiddlewareHandler, Context } from "hono";
import { ZodError, type ZodIssue } from "zod";
import type { Env } from "../context";
import { AppError, ValidationError } from "../utils/error.helper";

export const errorMiddleware: MiddlewareHandler<Env> = async (c: Context<Env>, next) => {
  try {
    await next();
  } catch (err: any) {
    const logger = c.get("logger");
    const method = c.req.method;
    const path = c.req.path;
    
    // Debug: Log error type and details
    logger.debug(`Error caught: ${err.constructor.name}`, {
      isAppError: err instanceof AppError,
      statusCode: err.statusCode,
      message: err.message
    });
    
    // Handle Zod validation errors
    if (err instanceof ZodError) {
      const zodError = err as ZodError;
      const errors = zodError.issues.map((e: ZodIssue) => ({
        path: e.path.join("."),
        message: e.message,
      }));

      logger.warn(`❌ Validation error on ${method} ${path}`, { errors });
      
      return c.json(
        {
          success: false,
          message: "Validation failed",
          errors,
        },
        400
      );
    }

    // Handle custom AppError and its subclasses
    if (err instanceof AppError) {
      logger.warn(`❌ ${err.name} on ${method} ${path}: ${err.message}`);
      
      const response: any = {
        success: false,
        message: err.message,
      };

      // Include error code if available
      if (err.code) {
        response.code = err.code;
      }

      // Include validation errors if it's a ValidationError
      if (err instanceof ValidationError && err.errors) {
        response.errors = err.errors;
      }

      return c.json(response, err.statusCode as any);
    }

    // Handle unknown errors
    logger.error(`❌ Unexpected error in ${method} ${path}:`, err);
    
    // Log the full stack trace for debugging
    if (err.stack) {
      logger.error("Stack trace:", err.stack);
    }

    // Don't expose internal error details in production
    const message = process.env.NODE_ENV === "production" 
      ? "Internal Server Error" 
      : (err.message || "Internal Server Error");

    return c.json(
      {
        success: false,
        message,
      },
      (err.status || err.statusCode || 500) as any
    );
  }
};
