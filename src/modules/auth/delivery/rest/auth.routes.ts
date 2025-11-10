import { z } from "zod";
import {
  registerSchema,
  loginSchema,
  AuthResponseSchema,
} from "./auth.dto";
import { ErrorResponseSchema, StandardSuccessResponseSchema } from "../../../../shared/api.shared.schema";
import { adminMiddleware } from "../../../../plugins/authorization";
import type { Env } from "../../../../context";
import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { PublicUserSchema } from "../../../../shared/entities/user.schema";
import {
  registerHandler,
  loginHandler,
  profileHandler,
  adminTestHandler,
} from "./auth.handler";

export const authController = new OpenAPIHono<Env>();

const registerRoute = createRoute({
  method: "post",
  path: "/register",
  request: {
    body: {
      content: {
        "application/json": {
          schema: registerSchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: AuthResponseSchema,
          }),
        },
      },
      description: "User registered successfully",
    },
    400: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Bad Request",
    },
    500: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Internal Server Error",
    },
  },
});

authController.openapi(registerRoute, registerHandler);

const loginRoute = createRoute({
  method: "post",
  path: "/login",
  request: {
    body: {
      content: {
        "application/json": {
          schema: loginSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: AuthResponseSchema,
          }),
        },
      },
      description: "Login successful",
    },
    400: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Bad Request",
    },
    500: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Internal Server Error",
    },
  },
});

authController.openapi(loginRoute, loginHandler);

const profileRoute = createRoute({
  method: "get",
  path: "/profile",
  security: [{ BearerAuth: [] }],
  responses: {
    200: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: PublicUserSchema,
          }),
        },
      },
      description: "Profile retrieved successfully",
    },
    401: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Unauthorized",
    },
    404: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "User not found",
    },
    500: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Internal Server Error",
    },
  },
});

authController.openapi(profileRoute, profileHandler);

const adminTestResponseSchema = z.object({
  message: z.string(),
  user: z.string(),
});

const adminTestRoute = createRoute({
  method: "get",
  path: "/admin/test",
  security: [{ BearerAuth: [] }],
  responses: {
    200: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: adminTestResponseSchema,
          }),
        },
      },
      description: "Admin access granted",
    },
    401: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Unauthorized",
    },
    403: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Forbidden: Admin access required",
    },
    500: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Internal Server Error",
    },
  },
});

authController.use(adminMiddleware); // Apply adminMiddleware globally to authController

authController.openapi(adminTestRoute, adminTestHandler);

