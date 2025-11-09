import { drizzle, PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { db as globalDb } from "../db"; // Import the global db instance

export interface UnitOfWork {
  // The transaction method will take a callback that receives a transactional DB instance
  transaction<T>(callback: (db: PostgresJsDatabase) => Promise<T>): Promise<T>;
}

export class DrizzleUnitOfWork implements UnitOfWork {
  constructor(private readonly client: postgres.Sql) {}

  async transaction<T>(callback: (db: PostgresJsDatabase) => Promise<T>): Promise<T> {
    // Use Drizzle's built-in transaction method
    return globalDb.transaction(async (tx) => {
      return callback(tx as PostgresJsDatabase);
    });
  }
}

export class SimpleUnitOfWork implements UnitOfWork {
  constructor(private readonly repo: any) {}
  async transaction<T>(callback: (db: any) => Promise<T>): Promise<T> {
    if (typeof this.repo.transaction === "function") {
      return this.repo.transaction(callback);
    }
    return callback(this.repo as any);
  }
}