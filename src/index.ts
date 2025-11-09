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
import { createRoute } from "@hono/zod-openapi";
import { z } from "zod";

const app = new OpenAPIHono<Env>();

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

