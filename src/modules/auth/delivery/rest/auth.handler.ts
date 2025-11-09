import type { Context } from "hono";
import { z } from "zod";
import { loginSchema, registerSchema } from "./auth.dto";
import { UserUsecaseImpl } from "../../../user/usecase/implementation/user.usecase.impl";
import type { Env } from "../../../../context";
import { DrizzleUnitOfWork } from "../../../../utils/unit-of-work";
import { client } from "../../../../db";
import { PublicUserSchema } from "../../../../shared/user.schema";
import { formatZodError, createInternalServerError } from "../../../../utils/error.helper";

const unitOfWork = new DrizzleUnitOfWork(client);
const userUsecase = new UserUsecaseImpl(unitOfWork);

export const registerHandler = async (c: Context<Env>) => {
  try {
    const payload = await registerSchema.parseAsync(await c.req.json());
    const result = await userUsecase.register(payload);
    return c.json(
      {
        success: true,
        message: "User registered successfully",
        data: result,
      },
      201
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(formatZodError(error), 400);
    }
    return c.json(createInternalServerError(), 500);
  }
};

export const loginHandler = async (c: Context<Env>) => {
  try {
    const payload = await loginSchema.parseAsync(await c.req.json());
    const result = await userUsecase.login(payload);
    return c.json(
      {
        success: true,
        message: "Login successful",
        data: result,
      },
      200
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return c.json(formatZodError(error), 400);
    }
    return c.json(createInternalServerError(), 500);
  }
};

export const profileHandler = async (c: Context<Env>) => {
  try {
    const payload = c.get("jwtPayload");
    const userId = payload.sub;
    const user = await userUsecase.getProfile(userId);

    if (!user) {
      return c.json({ success: false, message: "User not found" }, 404);
    }

    return c.json(
      {
        success: true,
        message: "Profile retrieved successfully",
        data: PublicUserSchema.parse(user),
      },
      200
    );
  } catch (error) {
    return c.json(createInternalServerError(), 500);
  }
};

export const adminTestHandler = async (c: Context<Env>) => {
  try {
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
  } catch (error) {
    return c.json(createInternalServerError(), 500);
  }
};
