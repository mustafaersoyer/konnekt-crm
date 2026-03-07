import { getMinioClient, ensureBucket, getPresignedDownloadUrl } from "../../lib/minio";

function getBucket(): string {
  return process.env.MINIO_BUCKET ?? "konnekt-uploads";
}

export function createFileRepository() {
  return {
    async upload(
      bucket: string,
      objectName: string,
      buffer: Buffer,
      size: number,
      contentType: string,
    ): Promise<void> {
      await ensureBucket(bucket);
      const mc = getMinioClient();
      await mc.putObject(bucket, objectName, buffer, size, {
        "Content-Type": contentType,
      });
    },

    async exists(bucket: string, objectName: string): Promise<boolean> {
      const mc = getMinioClient();
      try {
        await mc.statObject(bucket, objectName);
        return true;
      } catch {
        return false;
      }
    },

    async getPresignedUrl(bucket: string, objectName: string): Promise<string> {
      return getPresignedDownloadUrl(bucket, objectName);
    },

    async remove(bucket: string, objectName: string): Promise<void> {
      const mc = getMinioClient();
      await mc.removeObject(bucket, objectName);
    },

    getBucket,
  };
}

export type FileRepository = ReturnType<typeof createFileRepository>;
