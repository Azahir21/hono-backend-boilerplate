import bcrypt from "bcrypt";
import { sign, verify } from "hono/jwt";
import config from "../config";

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, 10);
};

export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

export const generateToken = async (payload: Record<string, unknown>): Promise<string> => {
  return sign(payload, config.jwt.secret, "HS256");
};

export const verifyToken = async (token: string): Promise<any> => {
  return verify(token, config.jwt.secret);
};
