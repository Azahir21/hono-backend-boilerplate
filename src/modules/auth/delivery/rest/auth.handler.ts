import type { Context } from "hono";
import { loginSchema, registerSchema } from "./auth.dto";
import { UserUsecaseImpl } from "../../../user/usecase/implementation/user.usecase.impl";
import type { Env } from "../../../../context";
import { DrizzleUnitOfWork } from "../../../../utils/unit-of-work";
import { client } from "../../../../db";
import { PublicUserSchema } from "../../../../shared/entities/user.schema";

const unitOfWork = new DrizzleUnitOfWork(client);
const userUsecase = new UserUsecaseImpl(unitOfWork);

export const registerHandler = async (c: Context<Env>) => {
  // Validate request body - Zod errors will be caught by error middleware
  const payload = await registerSchema.parseAsync(await c.req.json());
  
  // Call usecase - any errors thrown will be caught by error middleware
  const result = await userUsecase.register(payload);
  
  return c.json(
    {
      success: true,
      message: "User registered successfully",
      data: result,
    },
    201
  );
};

export const loginHandler = async (c: Context<Env>) => {
  // Validate request body - Zod errors will be caught by error middleware
  const payload = await loginSchema.parseAsync(await c.req.json());
  
  // Call usecase - any errors thrown will be caught by error middleware
  const result = await userUsecase.login(payload);
  
  return c.json(
    {
      success: true,
      message: "Login successful",
      data: result,
    },
    200
  );
};

export const profileHandler = async (c: Context<Env>) => {
  const payload = c.get("jwtPayload");
  const userId = payload.sub;
  
  // Call usecase - NotFoundError will be caught by error middleware
  const user = await userUsecase.getProfile(userId);
  
  return c.json(
    {
      success: true,
      message: "Profile retrieved successfully",
      data: PublicUserSchema.parse(user),
    },
    200
  );
};

export const adminTestHandler = async (c: Context<Env>) => {
  const payload = c.get("jwtPayload");
  
  return c.json(
    {
      success: true,
      message: "Admin access granted",
      data: {
        message: "Admin access granted",
        user: `User with role: ${payload.role}`,
      },
    },
    200
  );
};
