import type { Storage } from "./storage";
import type { LocalStorageConfig } from "../../config";
import { createWriteStream, createReadStream, promises as fsPromises, ReadStream } from "fs";
import { join, dirname } from "path";
import type { Logger } from "../../utils/logger";

export class LocalStorage implements Storage {
  private basePath: string;
  private logger: Logger;

  constructor(localStorageConfig: LocalStorageConfig, logger: Logger) {
    this.logger = logger;
    this.basePath = localStorageConfig.basePath || "./uploads";
    this.ensureBasePathExists();
    this.logger.info(`Local Storage initialized at ${this.basePath}`);
  }

  private async ensureBasePathExists() {
    try {
      await fsPromises.mkdir(this.basePath, { recursive: true });
    } catch (error) {
      this.logger.error(`Failed to create base path for local storage: ${error}`);
      throw error;
    }
  }

  private getFilePath(bucketName: string, objectName: string): string {
    return join(this.basePath, bucketName, objectName);
  }

  async upload(
    bucketName: string,
    objectName: string,
    file: Buffer | ReadStream,
  ): Promise<string> {
    const filePath = this.getFilePath(bucketName, objectName);
    const dir = dirname(filePath);

    await fsPromises.mkdir(dir, { recursive: true });

    const writeStream = createWriteStream(filePath);

    if (file instanceof ReadStream) {
      file.pipe(writeStream);
      await new Promise<void>((resolve, reject) => {
        file.on("end", () => resolve());
        file.on("error", reject);
      });
    } else {
      await fsPromises.writeFile(filePath, file);
    }

    return filePath;
  }

  async download(bucketName: string, objectName: string): Promise<ReadStream> {
    const filePath = this.getFilePath(bucketName, objectName);
    try {
      await fsPromises.access(filePath); // Check if file exists
      return createReadStream(filePath);
    } catch (error) {
      this.logger.error(`Failed to read file from local storage: ${error}`);
      throw new Error(`Failed to read file from local storage: ${error}`);
    }
  }

  async delete(bucketName: string, objectName: string): Promise<void> {
    const filePath = this.getFilePath(bucketName, objectName);
    try {
      await fsPromises.unlink(filePath);
    } catch (error) {
      this.logger.error(`Failed to delete file from local storage: ${error}`);
      throw new Error(`Failed to delete file from local storage: ${error}`);
    }
  }

  async getSignedUrl(
    bucketName: string,
    objectName: string,
    method: "GET" | "PUT",
    expiresInMinutes: number,
  ): Promise<string> {
    // For local storage, signed URLs are not directly applicable.
    // In a real-world scenario, you might serve these files via a web server
    // and generate a URL to that server, possibly with a temporary token.
    // For this boilerplate, we'll return the direct file path as a placeholder.
    this.logger.warn(
      "Signed URLs are not truly supported for local storage. Returning direct path.",
    );
    return this.getFilePath(bucketName, objectName);
  }
}
