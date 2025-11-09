import type { Context } from "hono";
import { z } from "zod";
import { TaskUsecaseImpl } from "../../usecase/implementation/task.usecase.impl";
import type { Env } from "../../../../context";
import { createTaskSchema, updateTaskSchema } from "./task.dto";
import { DrizzleUnitOfWork } from "../../../../utils/unit-of-work";
import { client } from "../../../../db";

const unitOfWork = new DrizzleUnitOfWork(client);
const taskUsecase = new TaskUsecaseImpl(unitOfWork);

export const createTaskHandler = async (c: Context<Env>) => {
  // Validate request body - Zod errors will be caught by error middleware
  const payload = await createTaskSchema.parseAsync(await c.req.json());
  const jwtPayload = c.get("jwtPayload");
  const userId = jwtPayload.sub;

  // Call usecase - any errors thrown will be caught by error middleware
  const task = await taskUsecase.createTask(userId, payload);
  
  return c.json(
    {
      success: true,
      message: "Task created successfully",
      data: task,
    },
    201
  );
};

export const getTaskByIdHandler = async (c: Context<Env>) => {
  // Parse and validate params - Zod errors will be caught by error middleware
  const parsedParams = z.object({ id: z.string().transform(Number) }).parse(c.req.param());
  const id = parsedParams.id;

  // Call usecase - NotFoundError will be caught by error middleware
  const task = await taskUsecase.getTaskById(id);

  return c.json(
    {
      success: true,
      message: "Task retrieved successfully",
      data: task,
    },
    200
  );
};

export const getTasksByUserIdHandler = async (c: Context<Env>) => {
  // Parse and validate params - Zod errors will be caught by error middleware
  const parsedParams = z.object({ userId: z.string().transform(Number) }).parse(c.req.param());
  const userId = parsedParams.userId;

  // Call usecase - any errors thrown will be caught by error middleware
  const tasks = await taskUsecase.getTasksByUserId(userId);
  
  return c.json(
    {
      success: true,
      message: "Tasks retrieved successfully",
      data: tasks,
    },
    200
  );
};

export const updateTaskHandler = async (c: Context<Env>) => {
  // Parse and validate params - Zod errors will be caught by error middleware
  const parsedParams = z.object({ id: z.string().transform(Number) }).parse(c.req.param());
  const id = parsedParams.id;
  
  // Validate request body - Zod errors will be caught by error middleware
  const payload = await updateTaskSchema.parseAsync(await c.req.json());

  // Call usecase - NotFoundError will be caught by error middleware
  const updatedTask = await taskUsecase.updateTask(id, payload);
  
  return c.json(
    {
      success: true,
      message: "Task updated successfully",
      data: updatedTask,
    },
    200
  );
};

export const deleteTaskHandler = async (c: Context<Env>) => {
  // Parse and validate params - Zod errors will be caught by error middleware
  const parsedParams = z.object({ id: z.string().transform(Number) }).parse(c.req.param());
  const id = parsedParams.id;

  // Call usecase - NotFoundError will be caught by error middleware
  await taskUsecase.deleteTask(id);
  
  return c.json(
    {
      success: true,
      message: "Task deleted successfully",
      data: null,
    },
    200
  );
};
