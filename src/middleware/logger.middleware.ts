import type { MiddlewareHandler, Context } from "hono";
import type { Env } from "../context";

export const loggerMiddleware: MiddlewareHandler<Env> = async (c: Context<Env>, next) => {
  const logger = c.get("logger");
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;
  
  // Log incoming request
  logger.info(`→ ${method} ${path}`);
  
  try {
    await next();
  } catch (error) {
    // Error will be handled by error middleware
    throw error;
  } finally {
    const end = Date.now();
    const duration = end - start;
    const status = c.res.status;
    
    // Log response with color coding based on status
    const statusPrefix = status >= 500 ? '❌' : status >= 400 ? '⚠️' : '✓';
    logger.info(`${statusPrefix} ${method} ${path} ${status} - ${duration}ms`);
  }
};
