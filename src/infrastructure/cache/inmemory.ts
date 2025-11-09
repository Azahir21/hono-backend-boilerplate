import type { Cache } from "./cache";
import type { Logger } from "../../utils/logger";

interface CacheEntry<T> {
  value: T;
  expiry: number; // Unix timestamp in milliseconds
}

export class InMemoryCache implements Cache {
  private cache = new Map<string, CacheEntry<any>>();
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
    this.logger.info("In-memory cache initialized");
    // Periodically clean up expired items
    setInterval(() => this.cleanupExpired(), 5 * 60 * 1000); // Every 5 minutes
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const expiry = ttlSeconds
      ? Date.now() + ttlSeconds * 1000
      : Number.MAX_SAFE_INTEGER; // Never expire if no TTL
    this.cache.set(key, { value, expiry });
  }

  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }
    if (Date.now() > entry.expiry) {
      this.cache.delete(key); // Remove expired entry
      return null;
    }
    return entry.value as T;
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
  }

  private cleanupExpired() {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiry) {
        this.cache.delete(key);
      }
    }
  }
}
