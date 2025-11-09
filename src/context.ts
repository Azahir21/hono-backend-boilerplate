import { Hono, type Context } from "hono";
import { createCache } from "./infrastructure/cache/factory";
import { createStorage } from "./infrastructure/storage/factory";
import { createEmailClient } from "./infrastructure/email/factory";
import type { Cache } from "./infrastructure/cache/cache";
import type { Storage } from "./infrastructure/storage/storage";
import type { EmailClient } from "./infrastructure/email/email";
import { db as globalDb } from "./db"; // Import the db instance
import config from "./config";
import { ConsoleLogger, LogLevel } from "./utils/logger";
import type { Logger } from "./utils/logger";

// Define the Env interface for Hono
export interface Env {
  Variables: {
    cache: Cache;
    storage: Storage;
    emailClient: EmailClient;
    db: typeof globalDb;
    logger: Logger;
    jwtPayload: { sub: number; role: string };
  };
  // Add any Hono Bindings here if needed (e.g., for Cloudflare Workers)
  // Bindings: {
  //   MY_KV_NAMESPACE: KVNamespace;
  // };
}

// AppContext will now be Context<Env>
export type AppContext = Context<Env>;

// Initialize services
const logger = new ConsoleLogger(config.log.level); // Initialize logger with configured level
const cache = createCache(logger);
const storage = createStorage(logger);
const emailClient = createEmailClient(logger);

 // Create a Hono app instance with the custom context
 const app = new Hono<Env>();
 
 // Middleware to inject services into the context
 app.use(async (c, next) => {
  c.set("cache", cache);
  c.set("storage", storage);
  c.set("emailClient", emailClient);
  c.set("db", globalDb); // Set db in the context
  c.set("logger", logger); // Set logger in the context
  await next();
});

export default app;
