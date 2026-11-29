import { ENV } from "../../../config/env";
import { IStorageService } from "./istorage-service";
import { S3Service } from "./s3.service";
import { MinioService } from "./minio-service";

let instance: IStorageService | null = null;

export function getStorageService(): IStorageService {
  if (instance) return instance;

  instance =
    ENV.STORAGE_DRIVER === "s3"
      ? S3Service.getInstance()
      : MinioService.getInstance();

  return instance;
}

export type { IStorageService, UploadOptions } from "./istorage-service";
