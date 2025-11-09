import { eq } from "drizzle-orm";
import { db as globalDb } from "../../../../db";
import { tasks } from "../../../../db/schemas/task";
import type { NewTask, Task } from "../../../../db/schemas/task";
import type { TaskRepository } from "../task.repository";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

export class TaskRepositoryImpl implements TaskRepository {
  private db: PostgresJsDatabase;

  constructor(db?: PostgresJsDatabase) {
    this.db = db || globalDb;
  }

  async create(newTask: NewTask): Promise<Task> {
    const [createdTask] = await this.db.insert(tasks).values(newTask).returning();
    if (!createdTask) {
      throw new Error("Failed to create task");
    }
    return createdTask;
  }

  async findById(id: number): Promise<Task | undefined> {
    const [task] = await this.db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async findByUserId(userId: number): Promise<Task[]> {
    const result = await this.db.select().from(tasks).where(eq(tasks.userId, userId));
    return result;
  }

  async update(id: number, taskData: Partial<NewTask>): Promise<Task> {
    const [updatedTask] = await this.db.update(tasks).set(taskData).where(eq(tasks.id, id)).returning();
    if (!updatedTask) {
      throw new Error("Failed to update task");
    }
    return updatedTask;
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(tasks).where(eq(tasks.id, id));
  }
}
