import { z } from "zod";
import { loginSchema, registerSchema } from "./delivery/rest/auth.dto";

export type RegisterRequest = z.infer<typeof registerSchema>;
export type LoginRequest = z.infer<typeof loginSchema>;
