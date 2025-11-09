import type { Context } from "hono";
import { z } from "zod";
import { TaskUsecaseImpl } from "../../usecase/implementation/task.usecase.impl";
import type { Env } from "../../../../context";
import { createTaskSchema, updateTaskSchema } from "./task.dto";
import { DrizzleUnitOfWork } from "../../../../utils/unit-of-work";
import { client } from "../../../../db";
import { formatZodError, createInternalServerError } from "../../../../utils/error.helper";

const unitOfWork = new DrizzleUnitOfWork(client);
const taskUsecase = new TaskUsecaseImpl(unitOfWork);

export const createTaskHandler = async (c: Context<Env>) => {
  try {
    const payload = await createTaskSchema.parseAsync(await c.req.json());
    const jwtPayload = c.get("jwtPayload");
    const userId = jwtPayload.sub;

    const task = await taskUsecase.createTask(userId, payload);
    return c.json(
      {
        success: true,
        message: "Task created successfully",
        data: task,
      },
      201
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(formatZodError(error), 400);
    }
    return c.json(createInternalServerError(), 500);
  }
};

export const getTaskByIdHandler = async (c: Context<Env>) => {
  try {
    const parsedParams = z.object({ id: z.string().transform(Number) }).parse(c.req.param());
    const id = parsedParams.id;

    const task = await taskUsecase.getTaskById(id);

    if (!task) {
      return c.json(
        {
          success: false,
          message: "Task not found",
        },
        404
      );
    }

    return c.json(
      {
        success: true,
        message: "Task retrieved successfully",
        data: task,
      },
      200
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(formatZodError(error), 400);
    }
    return c.json(createInternalServerError(), 500);
  }
};

export const getTasksByUserIdHandler = async (c: Context<Env>) => {
  try {
    const parsedParams = z.object({ userId: z.string().transform(Number) }).parse(c.req.param());
    const userId = parsedParams.userId;

    const tasks = await taskUsecase.getTasksByUserId(userId);
    return c.json(
      {
        success: true,
        message: "Tasks retrieved successfully",
        data: tasks,
      },
      200
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(formatZodError(error), 400);
    }
    return c.json(createInternalServerError(), 500);
  }
};

export const updateTaskHandler = async (c: Context<Env>) => {
  try {
    const parsedParams = z.object({ id: z.string().transform(Number) }).parse(c.req.param());
    const id = parsedParams.id;
    const payload = await updateTaskSchema.parseAsync(await c.req.json());

    const updatedTask = await taskUsecase.updateTask(id, payload);
    return c.json(
      {
        success: true,
        message: "Task updated successfully",
        data: updatedTask,
      },
      200
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(formatZodError(error), 400);
    }
    return c.json(createInternalServerError(), 500);
  }
};

export const deleteTaskHandler = async (c: Context<Env>) => {
  try {
    const parsedParams = z.object({ id: z.string().transform(Number) }).parse(c.req.param());
    const id = parsedParams.id;

    await taskUsecase.deleteTask(id);
    return c.json(
      {
        success: true,
        message: "Task deleted successfully",
        data: null,
      },
      200
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(formatZodError(error), 400);
    }
    return c.json(createInternalServerError(), 500);
  }
};
