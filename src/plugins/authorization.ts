import type { MiddlewareHandler } from "hono";
import { verifyToken } from "../utils/jwt.helper";

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const authHeader = c.req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ message: "Unauthorized" }, 401);
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return c.json({ message: "Unauthorized" }, 401);
  }

  try {
    const decodedPayload = await verifyToken(token);
    c.set("jwtPayload", decodedPayload);
    await next();
  } catch (error) {
    return c.json({ message: "Unauthorized" }, 401);
  }
};

export const adminMiddleware: MiddlewareHandler = async (c, next) => {
  const payload = c.get("jwtPayload");
  if (!payload || payload.role !== "admin") {
    return c.json({ message: "Forbidden: Admin access required" }, 403);
  }
  await next();
};
