import type { NewUser, User } from "../../../db/schemas/user";

export interface UserRepository {
  create(user: NewUser): Promise<User>;
  findByUsername(username: string): Promise<User | undefined>;
  findByEmail(email: string): Promise<User | undefined>;
  findById(id: number): Promise<User | undefined>;
  update(id: number, user: Partial<NewUser>): Promise<User>;
  delete(id: number): Promise<void>;
}
