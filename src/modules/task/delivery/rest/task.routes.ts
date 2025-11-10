import { z } from "zod";
import { authMiddleware } from "../../../../plugins/authorization";
import type { Env } from "../../../../context";
import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import {
  ErrorResponseSchema,
  StandardSuccessResponseSchema,
} from "../../../../shared/api.shared.schema";
import { createTaskSchema, updateTaskSchema } from "./task.dto";
import { TaskSchema } from "../../../../shared/entities/task.schema";
import {
  createTaskHandler,
  getTaskByIdHandler,
  getTasksByUserIdHandler,
  updateTaskHandler,
  deleteTaskHandler,
} from "./task.handler";

export const taskController = new OpenAPIHono<Env>();

// Apply authMiddleware to all task routes
taskController.use(authMiddleware);

const createTaskRoute = createRoute({
  method: "post",
  path: "/",
  security: [{ BearerAuth: [] }],
  request: {
    body: {
      content: {
        "application/json": {
          schema: createTaskSchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: TaskSchema,
          }),
        },
      },
      description: "Task created successfully",
    },
    400: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Bad Request",
    },
    401: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Unauthorized",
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

taskController.openapi(createTaskRoute, createTaskHandler);

const getTaskByIdRoute = createRoute({
  method: "get",
  path: "/{id}",
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: TaskSchema.optional(),
          }),
        },
      },
      description: "Task retrieved successfully",
    },
    400: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Bad Request",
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
      description: "Task not found",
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

taskController.openapi(getTaskByIdRoute, getTaskByIdHandler);

const getTasksByUserIdRoute = createRoute({
  method: "get",
  path: "/user/{userId}",
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({
      userId: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: z.array(TaskSchema),
          }),
        },
      },
      description: "Tasks retrieved successfully",
    },
    400: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Bad Request",
    },
    401: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Unauthorized",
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

taskController.openapi(getTasksByUserIdRoute, getTasksByUserIdHandler);

const updateTaskRoute = createRoute({
  method: "put",
  path: "/{id}",
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
    body: {
      content: {
        "application/json": {
          schema: updateTaskSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: TaskSchema,
          }),
        },
      },
      description: "Task updated successfully",
    },
    400: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Bad Request",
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
      description: "Task not found",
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

taskController.openapi(updateTaskRoute, updateTaskHandler);

const deleteTaskRoute = createRoute({
  method: "delete",
  path: "/{id}",
  security: [{ BearerAuth: [] }],
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": {
          schema: StandardSuccessResponseSchema.extend({
            data: z.null(),
          }),
        },
      },
      description: "Task deleted successfully",
    },
    400: {
      content: {
        "application/json": {
          schema: ErrorResponseSchema,
        },
      },
      description: "Bad Request",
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
      description: "Task not found",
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

taskController.openapi(deleteTaskRoute, deleteTaskHandler);
