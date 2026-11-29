import fs from "fs";
import logger from "../../../config/logger";
import { ENV } from "../../../config/env";
import * as Minio from "minio";
import { IStorageService, UploadOptions } from "./istorage-service";

export class MinioService implements IStorageService {
  private readonly client: Minio.Client;
  private static instance: MinioService;

  constructor() {
    this.client = new Minio.Client({
      endPoint: "127.0.0.1",
      port: 9000,
      useSSL: false,
      accessKey: "zikdevadmin",
      secretKey: "zikdev2025",
    });

    logger.info("MinioService initialisé avec succès");
  }

  public static getInstance(): MinioService {
    if (!MinioService.instance) {
      MinioService.instance = new MinioService();
    }
    return MinioService.instance;
  }

  async bucketExists(bucketName: string): Promise<boolean> {
    return this.client.bucketExists(bucketName);
  }

  async createBucketIfNotExists(bucketName: string): Promise<void> {
    const exists = await this.bucketExists(bucketName);
    if (!exists) await this.client.makeBucket(bucketName);
  }

  async uploadFile(
    bucketName: string,
    objectName: string,
    fileBuffer: Buffer,
    options?: UploadOptions,
  ): Promise<void> {
    await this.createBucketIfNotExists(bucketName);
    await this.client.putObject(
      bucketName,
      objectName,
      fileBuffer,
      fileBuffer.length,
      {
        "Content-Type": options?.contentType ?? "application/octet-stream",
        ...options?.metadata,
      },
    );
  }

  async downloadFile(
    bucketName: string,
    objectName: string,
    downloadPath: string,
  ) {
    await this.client.fGetObject(bucketName, objectName, downloadPath);
  }

  async deleteFile(bucketName: string, objectName: string): Promise<void> {
    await this.client.removeObject(bucketName, objectName);
  }

  async generatePresignedUrl(
    bucketName: string,
    objectName: string,
    expiry = 24 * 60 * 60,
  ): Promise<string> {
    return this.client.presignedGetObject(bucketName, objectName, expiry);
  }

  async presignGetUrl(
    bucketName: string,
    objectName: string,
    expiry = 24 * 60 * 60,
  ) {
    return this.generatePresignedUrl(bucketName, objectName, expiry);
  }
}
