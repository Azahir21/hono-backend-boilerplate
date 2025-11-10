import type { LoginRequest, RegisterRequest } from "../../auth/auth.types";
import type { User } from "../../../db/schemas/user";
import type { PublicUser } from "../../../shared/entities/user.schema";

export type AuthResponse = {
  token: string;
  user: PublicUser;
};

export interface UserUsecase {
  register(req: RegisterRequest): Promise<AuthResponse>;
  login(req: LoginRequest): Promise<AuthResponse>;
  getProfile(userId: number): Promise<User | undefined>;
}
