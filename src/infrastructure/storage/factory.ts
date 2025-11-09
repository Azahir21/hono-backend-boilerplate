import type { Storage } from "./storage";
import { S3Storage } from "./s3";
import { LocalStorage } from "./local";
import config from "../../config";
import type { Logger } from "../../utils/logger";

export function createStorage(logger: Logger): Storage {
  switch (config.storage.type) {
    case "s3":
      return new S3Storage(config.storage.s3, logger);
    case "local":
      return new LocalStorage(config.storage.local, logger);
    default:
      logger.warn(
        `Unknown storage type: ${config.storage.type}. Falling back to local storage.`,
      );
      return new LocalStorage(config.storage.local, logger);
  }
}
