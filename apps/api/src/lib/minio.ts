import { Client as MinioClient } from "minio";
import { logger } from "./logger";

let client: MinioClient | null = null;

export function getMinioClient(): MinioClient {
  if (client) return client;

  client = new MinioClient({
    endPoint: process.env.MINIO_ENDPOINT ?? "localhost",
    port: Number(process.env.MINIO_PORT) || 9000,
    useSSL: process.env.NODE_ENV === "production",
    accessKey: process.env.MINIO_ACCESS_KEY ?? "minioadmin",
    secretKey: process.env.MINIO_SECRET_KEY ?? "minioadmin",
  });

  logger.info("MinIO client initialized");
  return client;
}

export async function ensureBucket(bucketName: string): Promise<void> {
  const mc = getMinioClient();
  const exists = await mc.bucketExists(bucketName);
  if (!exists) {
    await mc.makeBucket(bucketName);
    logger.info({ bucket: bucketName }, "MinIO bucket created");
  }
}

export async function getPresignedUploadUrl(
  bucketName: string,
  objectName: string,
  expirySeconds = 3600,
): Promise<string> {
  const mc = getMinioClient();
  return mc.presignedPutObject(bucketName, objectName, expirySeconds);
}

export async function getPresignedDownloadUrl(
  bucketName: string,
  objectName: string,
  expirySeconds = 3600,
): Promise<string> {
  const mc = getMinioClient();
  return mc.presignedGetObject(bucketName, objectName, expirySeconds);
}
