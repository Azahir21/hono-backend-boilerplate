import { eq, and } from "drizzle-orm";
import { db as globalDb } from "../../../../db";
import { users } from "../../../../db/schemas/user";
import type { NewUser, User } from "../../../../db/schemas/user";
import type { UserRepository } from "../user.repository";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

export class UserRepositoryImpl implements UserRepository {
  private db: PostgresJsDatabase;

  constructor(db?: PostgresJsDatabase) {
    this.db = db || globalDb;
  }

  async create(newUser: NewUser): Promise<User> {
    const [createdUser] = await this.db.insert(users).values(newUser).returning();
    if (!createdUser) {
      throw new Error("Failed to create user");
    }
    return createdUser;
  }

  async findByUsername(username: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async findById(id: number): Promise<User | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async update(id: number, userData: Partial<NewUser>): Promise<User> {
    const [updatedUser] = await this.db.update(users).set(userData).where(eq(users.id, id)).returning();
    if (!updatedUser) {
      throw new Error("Failed to update user");
    }
    return updatedUser;
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id));
  }
}
