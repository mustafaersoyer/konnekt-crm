import { randomUUID } from "node:crypto";
import { logger } from "../../lib/logger";
import { ValidationError, NotFoundError } from "../../lib/errors";
import { FILE_UPLOAD } from "@konnekt/config";
import type { FileRepository } from "./file.repository";

const ALLOWED_MIME_TYPES: readonly string[] = [
  ...FILE_UPLOAD.ALLOWED_IMAGE_TYPES,
  ...FILE_UPLOAD.ALLOWED_DOCUMENT_TYPES,
];

const MAX_SIZE_BYTES = FILE_UPLOAD.MAX_SIZE_MB * 1024 * 1024;

export interface FileMetadata {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
}

export function createFileService(repo: FileRepository) {
  return {
    async upload(workspaceId: string, file: File): Promise<FileMetadata> {
      if (file.size > MAX_SIZE_BYTES) {
        throw new ValidationError(
          `File size exceeds the ${FILE_UPLOAD.MAX_SIZE_MB}MB limit`,
        );
      }

      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        throw new ValidationError(
          `File type '${file.type}' is not allowed. Allowed: ${ALLOWED_MIME_TYPES.join(", ")}`,
        );
      }

      const bucket = repo.getBucket();
      const fileId = randomUUID();
      const objectName = `${workspaceId}/${fileId}/${file.name}`;
      const buffer = Buffer.from(await file.arrayBuffer());

      await repo.upload(bucket, objectName, buffer, file.size, file.type);

      const url = await repo.getPresignedUrl(bucket, objectName);

      logger.info(
        { workspaceId, fileId, filename: file.name, size: file.size },
        "File uploaded",
      );

      return {
        id: fileId,
        url,
        filename: file.name,
        mimeType: file.type,
        size: file.size,
      };
    },

    async getUrl(
      workspaceId: string,
      fileId: string,
      filename: string,
    ): Promise<string> {
      const bucket = repo.getBucket();
      const objectName = `${workspaceId}/${fileId}/${filename}`;

      const found = await repo.exists(bucket, objectName);
      if (!found) {
        throw new NotFoundError("File", fileId);
      }

      return repo.getPresignedUrl(bucket, objectName);
    },

    async delete(
      workspaceId: string,
      fileId: string,
      filename: string,
    ): Promise<void> {
      const bucket = repo.getBucket();
      const objectName = `${workspaceId}/${fileId}/${filename}`;

      const found = await repo.exists(bucket, objectName);
      if (!found) {
        throw new NotFoundError("File", fileId);
      }

      await repo.remove(bucket, objectName);

      logger.info({ workspaceId, fileId }, "File deleted");
    },
  };
}

export type FileService = ReturnType<typeof createFileService>;
