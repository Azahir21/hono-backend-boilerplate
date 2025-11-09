import type { NewTask, Task } from "../../../../db/schemas/task";
import type { TaskUsecase } from "../task.usecase";
import type { UnitOfWork } from "../../../../utils/unit-of-work";
import { TaskRepositoryImpl } from "../../repository/implementation/task.repository.impl";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

export class TaskUsecaseImpl implements TaskUsecase {
  constructor(private unitOfWork: UnitOfWork) {}

  async createTask(userId: number, newTaskData: Omit<NewTask, "userId">): Promise<Task> {
    return this.unitOfWork.transaction(async (tx: PostgresJsDatabase) => {
      const taskRepository = new TaskRepositoryImpl(tx);
      const newTask: NewTask = {
        ...newTaskData,
        userId: userId,
      };
      return taskRepository.create(newTask);
    });
  }

  async getTaskById(id: number): Promise<Task | undefined> {
    const taskRepository = new TaskRepositoryImpl(); // Use global db for read-only
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new Error("Task not found");
    }
    return task;
  }

  async getTasksByUserId(userId: number): Promise<Task[]> {
    const taskRepository = new TaskRepositoryImpl(); // Use global db for read-only
    return taskRepository.findByUserId(userId);
  }

  async updateTask(id: number, taskData: Partial<NewTask>): Promise<Task> {
    return this.unitOfWork.transaction(async (tx: PostgresJsDatabase) => {
      const taskRepository = new TaskRepositoryImpl(tx);
      const updatedTask = await taskRepository.update(id, taskData);
      if (!updatedTask) {
        throw new Error("Task not found or could not be updated");
      }
      return updatedTask;
    });
  }

  async deleteTask(id: number): Promise<void> {
    return this.unitOfWork.transaction(async (tx: PostgresJsDatabase) => {
      const taskRepository = new TaskRepositoryImpl(tx);
      await taskRepository.delete(id);
    });
  }
}
