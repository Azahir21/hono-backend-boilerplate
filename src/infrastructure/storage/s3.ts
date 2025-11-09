import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { Storage } from "./storage";
import type { S3StorageConfig } from "../../config";
import { ReadStream } from "fs";
import type { Logger } from "../../utils/logger";
import { Readable } from "stream";

export class S3Storage implements Storage {
  private client: S3Client;
  private bucket: string;
  private logger: Logger;

  constructor(s3Config: S3StorageConfig, logger: Logger) {
    this.logger = logger;
    this.client = new S3Client({
      region: s3Config.region,
      credentials: {
        accessKeyId: s3Config.accessKeyId!,
        secretAccessKey: s3Config.secretAccessKey!,
      },
      endpoint: s3Config.endpoint,
      forcePathStyle: s3Config.forcePathStyle,
      // sslEnabled: !s3Config.disableSsl, // sslEnabled is not a direct property of S3ClientConfig
    });
    this.bucket = s3Config.bucket!;
    this.logger.info("S3 Storage initialized");
  }

  async upload(
    bucketName: string,
    objectName: string,
    file: Buffer | ReadStream,
    mimetype?: string,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: bucketName || this.bucket,
      Key: objectName,
      Body: file,
      ContentType: mimetype,
    });

    await this.client.send(command);
    return `s3://${bucketName || this.bucket}/${objectName}`;
  }

  async download(bucketName: string, objectName: string): Promise<Buffer | Readable> {
    const command = new GetObjectCommand({
      Bucket: bucketName || this.bucket,
      Key: objectName,
    });

    const response = await this.client.send(command);
    if (!response.Body) {
      throw new Error("File not found or empty");
    }
    // AWS SDK v3 GetObjectCommand Body can be Readable | ReadableStream | Blob
    // For Node.js, it's typically Readable (a ReadStream).
    // For browser, it's ReadableStream or Blob.
    // We'll return it as is, and let the consumer handle the stream.
    return response.Body as Readable;
  }

  async delete(bucketName: string, objectName: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: bucketName || this.bucket,
      Key: objectName,
    });

    await this.client.send(command);
  }

  async getSignedUrl(
    bucketName: string,
    objectName: string,
    method: "GET" | "PUT",
    expiresInMinutes: number,
  ): Promise<string> {
    const command = method === "GET"
      ? new GetObjectCommand({ Bucket: bucketName || this.bucket, Key: objectName })
      : new PutObjectCommand({ Bucket: bucketName || this.bucket, Key: objectName });

    const url = await getSignedUrl(this.client, command, {
      expiresIn: expiresInMinutes * 60, // expiresIn is in seconds
    });
    return url;
  }
}
