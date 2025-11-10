import type { LoginRequest, RegisterRequest } from "../../../auth/auth.types";
import type { UserUsecase, AuthResponse } from "../user.usecase";
import { hashPassword, comparePassword, generateToken } from "../../../../utils/jwt.helper";
import type { User } from "../../../../db/schemas/user";
import { PublicUserSchema } from "../../../../shared/entities/user.schema";
import type { UnitOfWork } from "../../../../utils/unit-of-work";
import { UserRepositoryImpl } from "../../repository/implementation/user.repository.impl";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { ConflictError, UnauthorizedError, NotFoundError } from "../../../../utils/error.helper";

export class UserUsecaseImpl implements UserUsecase {
  constructor(private unitOfWork: UnitOfWork) {}

  async register(req: RegisterRequest): Promise<AuthResponse> {
    return this.unitOfWork.transaction(async (tx: PostgresJsDatabase) => {
      const userRepository = new UserRepositoryImpl(tx);
      const { username, email, password } = req;

      const existingUserByUsername = await userRepository.findByUsername(username);
      if (existingUserByUsername) {
        throw new ConflictError("Username already exists");
      }

      const existingUserByEmail = await userRepository.findByEmail(email);
      if (existingUserByEmail) {
        throw new ConflictError("Email already exists");
      }

      const hashedPassword = await hashPassword(password);

      const newUser = {
        username,
        email,
        password: hashedPassword,
        role: "user", // Default role
        status: "active", // Default status
      };

      const createdUser = await userRepository.create(newUser);

      const token = await generateToken({
        sub: createdUser.id,
        role: createdUser.role,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 1 day expiry
      });

      return {
        token,
        user: PublicUserSchema.parse(createdUser),
      };
    });
  }

  async login(req: LoginRequest): Promise<AuthResponse> {
    const userRepository = new UserRepositoryImpl(); // Use global db for read-only
    const { username, password } = req;

    const user = await userRepository.findByUsername(username);
    if (!user) {
      throw new UnauthorizedError("Invalid username or password");
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid username or password");
    }

    const token = await generateToken({
      sub: user.id,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 1 day expiry
    });

    return {
      token,
      user: PublicUserSchema.parse(user),
    };
  }

  async getProfile(userId: number): Promise<User | undefined> {
    const userRepository = new UserRepositoryImpl(); // Use global db for read-only
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return user;
  }
}
