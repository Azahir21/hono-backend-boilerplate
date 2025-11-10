import {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
} from "graphql";
import type { TaskUsecase } from "../../usecase/task.usecase";
import type { Task } from "../../../../db/schemas/task";
import { TaskSchema } from "../../../../shared/entities/task.schema"; 

export const TaskType = new GraphQLObjectType({
  name: "Task",
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLInt) },
    title: { type: new GraphQLNonNull(GraphQLString) },
    description: { type: GraphQLString },
    status: { type: new GraphQLNonNull(GraphQLString) },
    userId: { type: new GraphQLNonNull(GraphQLInt) },
    createdAt: { type: new GraphQLNonNull(GraphQLString) },
    updatedAt: { type: new GraphQLNonNull(GraphQLString) },
  }),
});

export const createTaskResolvers = (taskUsecase: TaskUsecase) => ({
  taskQueries: {
    task: {
      type: TaskType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLInt) },
      },
      resolve: async (parent: any, args: { id: number }) => {
        const task = await taskUsecase.getTaskById(args.id);
        if (!task) {
          throw new Error("Task not found");
        }
        return task;
      },
    },
    tasksByUser: {
      type: new GraphQLList(TaskType),
      args: {
        userId: { type: new GraphQLNonNull(GraphQLInt) },
      },
      resolve: async (parent: any, args: { userId: number }) => {
        return taskUsecase.getTasksByUserId(args.userId);
      },
    },
  },
  taskMutations: {
    createTask: {
      type: TaskType,
      args: {
        userId: { type: new GraphQLNonNull(GraphQLInt) },
        title: { type: new GraphQLNonNull(GraphQLString) },
        description: { type: GraphQLString },
        status: { type: GraphQLString },
      },
      resolve: async (parent: any, args: Omit<Task, "id" | "createdAt" | "updatedAt">) => {
        const { userId, title, description, status } = args;
        const newTaskData = { title, description, status: status || "todo" };
        return taskUsecase.createTask(userId, newTaskData);
      },
    },
    updateTask: {
      type: TaskType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLInt) },
        title: { type: GraphQLString },
        description: { type: GraphQLString },
        status: { type: GraphQLString },
      },
      resolve: async (parent: any, args: { id: number; title?: string; description?: string; status?: string }) => {
        const { id, status, ...restUpdateData } = args;
        const updateData: { title?: string; description?: string; status?: "todo" | "in-progress" | "done" } = { ...restUpdateData };

        if (status !== undefined) {
          updateData.status = TaskSchema.shape.status.parse(status);
        }

        const updatedTask = await taskUsecase.updateTask(id, updateData);
        if (!updatedTask) {
          throw new Error("Task not found or could not be updated");
        }
        return updatedTask;
      },
    },
    deleteTask: {
      type: GraphQLString,
      args: {
        id: { type: new GraphQLNonNull(GraphQLInt) },
      },
      resolve: async (parent: any, args: { id: number }) => {
        await taskUsecase.deleteTask(args.id);
        return `Task with ID ${args.id} deleted successfully`;
      },
    },
  },
});
