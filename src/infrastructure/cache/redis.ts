import { createClient } from "redis";
import type { RedisClientType } from "redis";
import type { Cache } from "./cache";
import type { RedisConfig } from "../../config";
import type { Logger } from "../../utils/logger";

export class RedisCache implements Cache {
  private client: RedisClientType;
  private logger: Logger;

  constructor(redisConfig: RedisConfig, logger: Logger) {
    this.logger = logger;
    this.client = createClient({
      url: `redis://${redisConfig.password ? `:${redisConfig.password}@` : ""}${redisConfig.addr}/${redisConfig.db}`,
    });

    this.client.on("error", (err) => this.logger.error("Redis Client Error", err));
    this.client.connect().then(() => {
      this.logger.info("Redis cache connected");
    }).catch((err) => {
      this.logger.error("Failed to connect to Redis", err);
    });
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const serializedValue = JSON.stringify(value);
    if (ttlSeconds) {
      await this.client.setEx(key, ttlSeconds, serializedValue);
    } else {
      await this.client.set(key, serializedValue);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    const serializedValue = await this.client.get(key);
    if (!serializedValue) {
      return null;
    }
    return JSON.parse(serializedValue) as T;
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}
