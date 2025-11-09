import type { NewTask, Task } from "../../../db/schemas/task";

export interface TaskUsecase {
  createTask(userId: number, newTask: Omit<NewTask, "userId">): Promise<Task>;
  getTaskById(id: number): Promise<Task | undefined>;
  getTasksByUserId(userId: number): Promise<Task[]>;
  updateTask(id: number, taskData: Partial<NewTask>): Promise<Task>;
  deleteTask(id: number): Promise<void>;
}
