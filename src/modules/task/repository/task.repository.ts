import type { NewTask, Task } from "../../../db/schemas/task";

export interface TaskRepository {
  create(newTask: NewTask): Promise<Task>;
  findById(id: number): Promise<Task | undefined>;
  findByUserId(userId: number): Promise<Task[]>;
  update(id: number, taskData: Partial<NewTask>): Promise<Task>;
  delete(id: number): Promise<void>;
}
