import { ReadStream } from "fs";
import { Readable } from "stream";

export interface Storage {
  upload(
    bucketName: string,
    objectName: string,
    file: Buffer | ReadStream,
    mimetype?: string,
  ): Promise<string>;
  download(bucketName: string, objectName: string): Promise<Buffer | Readable>;
  delete(bucketName: string, objectName: string): Promise<void>;
  getSignedUrl(
    bucketName: string,
    objectName: string,
    method: "GET" | "PUT",
    expiresInMinutes: number,
  ): Promise<string>;
}
