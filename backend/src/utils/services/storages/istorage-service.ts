export interface UploadOptions {
  contentType?: string;
  metadata?: Record<string, string>;
}

export interface IStorageService {
  bucketExists(bucketName: string): Promise<boolean>;
  createBucketIfNotExists(bucketName: string): Promise<void>;
  uploadFile(
    bucketName: string,
    objectName: string,
    fileBuffer: Buffer,
    options?: UploadOptions,
  ): Promise<void>;
  downloadFile(
    bucketName: string,
    objectName: string,
    downloadPath: string,
  ): Promise<void>;
  deleteFile(bucketName: string, objectName: string): Promise<void>;
  generatePresignedUrl(
    bucketName: string,
    objectName: string,
    expiry?: number,
  ): Promise<string>;
  presignGetUrl(
    bucketName: string,
    objectName: string,
    expiry?: number,
  ): Promise<string>;
}
