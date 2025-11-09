import type { Cache } from "./cache";
import { RedisCache } from "./redis";
import { InMemoryCache } from "./inmemory";
import config from "../../config";
import type { Logger } from "../../utils/logger";

export function createCache(logger: Logger): Cache {
  switch (config.cache.type) {
    case "redis":
      return new RedisCache(config.cache.redis, logger);
    case "in-memory":
      return new InMemoryCache(logger);
    default:
      logger.warn(
        `Unknown cache type: ${config.cache.type}. Falling back to in-memory cache.`,
      );
      return new InMemoryCache(logger);
  }
}
