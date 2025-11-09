import "dotenv/config";
import { z } from "zod";
import { LogLevel } from "../utils/logger";

// Zod schema for log configuration
const LogConfigSchema = z.object({
  level: z.nativeEnum(LogLevel).default(LogLevel.INFO),
});

export type SmtpConfig = {
  host?: string;
  port: number;
  user?: string;
  pass?: string;
  from?: string;
};

export type RedisConfig = {
  port: number;
  addr: string;
  password?: string;
  db: number;
};

export type S3StorageConfig = {
  region?: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  bucket?: string;
  endpoint?: string;
  disableSsl?: boolean;
  forcePathStyle?: boolean;
};

export type LocalStorageConfig = {
  basePath?: string;
};

const config = {
  env: process.env.SERVER_ENV || "development",
  port: process.env.SERVER_PORT || 8080,
  graphqlPort: process.env.GRAPHQL_PORT || 8081,
  jwt: {
    secret: process.env.JWT_SECRET || "your-secret-key-change-this-in-production",
    expiryHours: parseInt(process.env.JWT_EXPIRY_HOURS || "72", 10),
  },
  db: {
    url: process.env.DATABASE_URL,
  },
  defaultAdmin: {
    username: process.env.DEFAULT_ADMIN_USERNAME || "admin",
    email: process.env.DEFAULT_ADMIN_EMAIL || "admin@example.com",
    password: process.env.DEFAULT_ADMIN_PASSWORD || "admin123",
  },
  cache: {
    type: process.env.CACHE_TYPE || "in-memory", // Default to in-memory if not specified
    redis: {
      port: parseInt(process.env.REDIS_PORT || "6379", 10),
      addr: process.env.REDIS_ADDR || "localhost:6379",
      password: process.env.REDIS_PASSWORD || "",
      db: parseInt(process.env.REDIS_DB || "0", 10),
    },
  },
  storage: {
    type: process.env.STORAGE_TYPE || "local", // Default to local
    s3: {
      region: process.env.S3_REGION,
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
      bucket: process.env.S3_BUCKET,
      endpoint: process.env.S3_ENDPOINT,
      disableSsl: process.env.S3_DISABLE_SSL === "true",
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    },
    local: {
      basePath: "./uploads", // Default local storage path
    },
  },
  email: {
    type: process.env.EMAIL_CLIENT_TYPE || "smtp", // Default to SMTP
    smtp: {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587", 10),
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
      from: process.env.SMTP_FROM,
    },
  },
  log: LogConfigSchema.parse({
    level: process.env.LOG_LEVEL ? LogLevel[process.env.LOG_LEVEL.toUpperCase() as keyof typeof LogLevel] : undefined,
  }),

};

export default config;
