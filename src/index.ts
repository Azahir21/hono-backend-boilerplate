import { OpenAPIHono } from "@hono/zod-openapi";
import { swaggerUI } from "@hono/swagger-ui";
import type { AppContext, Env } from "./context"; // Import the AppContext type
import { authController } from "./modules/auth/delivery/rest/auth.routes";
import { taskController } from "./modules/task/delivery/rest/task.routes";
import { graphqlServer } from "@hono/graphql-server";
import { schema } from "./graphql/schema";
import { apiReference } from "@scalar/hono-api-reference";
import config from "./config";
import { errorMiddleware } from "./middleware/error.middleware"; // Import error middleware
import { loggerMiddleware } from "./middleware/logger.middleware"; // Import logger middleware
import { createRoute } from "@hono/zod-openapi";
import { z } from "zod";
import { createCache } from "./infrastructure/cache/factory";
import { createStorage } from "./infrastructure/storage/factory";
import { createEmailClient } from "./infrastructure/email/factory";
import { db as globalDb } from "./db";
import { ConsoleLogger } from "./utils/logger";
import { NotFoundError, UnauthorizedError, BadRequestError, ConflictError, AppError } from "./utils/error.helper";

const app = new OpenAPIHono<Env>();

// Initialize services
const logger = new ConsoleLogger(config.log.level);
const cache = createCache(logger);
const storage = createStorage(logger);
const emailClient = createEmailClient(logger);

// Middleware to inject services into the context (MUST BE FIRST)
app.use(async (c, next) => {
  c.set("cache", cache);
  c.set("storage", storage);
  c.set("emailClient", emailClient);
  c.set("db", globalDb);
  c.set("logger", logger);
  await next();
});

// Apply logger middleware to log all requests
app.use("*", loggerMiddleware);

// Apply error middleware to handle errors globally
app.use("*", errorMiddleware);

// Handle errors with onError hook for better error handling in OpenAPIHono
app.onError((err, c) => {
  const logger = c.get("logger");
  const method = c.req.method;
  const path = c.req.path;
  
  logger.debug(`onError caught: ${err.constructor.name}`);
  
  // Handle custom AppError and its subclasses
  if (err instanceof AppError) {
    logger.warn(`❌ ${err.name} on ${method} ${path}: ${err.message}`);
    
    const response: any = {
      success: false,
      message: err.message,
    };

    if ((err as AppError).code) {
      response.code = (err as AppError).code;
    }

    return c.json(response, (err as AppError).statusCode as any);
  }

  // Handle Zod errors
  if (err.name === "ZodError" || (err as any).issues) {
    const zodErr = err as z.ZodError;
    const errors = zodErr.issues.map((e) => ({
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
      400 as any
    );
  }

  // Handle unknown errors
  logger.error(`❌ Unexpected error in ${method} ${path}:`, err);
  
  if (err.stack) {
    logger.error("Stack trace:", err.stack);
  }

  const message = config.env === "production" 
    ? "Internal Server Error" 
    : (err.message || "Internal Server Error");

  return c.json(
    {
      success: false,
      message,
    },
    500 as any
  );
});

// Serve OpenAPI spec
app.doc("/openapi.json", {
  openapi: "3.0.0",
  info: {
    version: "1.0.0",
    title: "Hono Backend API",
  },
});

// Swagger UI for OpenAPI documentation
app.get(
  "/docs",
  apiReference({
    url: "/openapi.json",
    pageTitle: "API Reference",
  }),
);

app.basePath("/api/v1");

app.get("/ping", (c) => {
  return c.json({ message: "pong" });
});

// Test routes to demonstrate error logging
app.get("/test-errors/not-found", (c) => {
  throw new NotFoundError("User not found");
});

app.get("/test-errors/unauthorized", (c) => {
  throw new UnauthorizedError("Invalid username or password");
});

app.get("/test-errors/bad-request", (c) => {
  throw new BadRequestError("Invalid request parameters");
});

app.get("/test-errors/conflict", (c) => {
  throw new ConflictError("Email already exists");
});

app.get("/test-errors/generic", (c) => {
  throw new Error("This is a generic error");
});

const testRoute = createRoute({
  method: "get",
  path: "/test",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z.object({
            message: z.string(),
          }),
        },
      },
      description: "Test message",
    },
  },
});

app.openapi(testRoute, (c) => {
  return c.json({ message: "Test successful!" });
});

app.route("/auth", authController);
app.route("/tasks", taskController);


// GraphQL Endpoint
app.use(
  "/graphql",
  graphqlServer({
    schema,
  }),
);

export default app;

