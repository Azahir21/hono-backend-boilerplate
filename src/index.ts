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

