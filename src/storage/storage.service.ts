import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

@Injectable()
export class StorageService {
  private readonly s3?: S3Client;
  constructor(private config: ConfigService) {
    if (config.get('STORAGE_DRIVER') === 's3') this.s3 = new S3Client({ region: config.get('S3_REGION'), endpoint: config.get('S3_ENDPOINT') || undefined, forcePathStyle: Boolean(config.get('S3_ENDPOINT')), credentials: { accessKeyId: config.get('S3_ACCESS_KEY_ID')!, secretAccessKey: config.get('S3_SECRET_ACCESS_KEY')! } });
  }
  async save(file: Express.Multer.File, ownerId: string) {
    const key = `${ownerId}/${randomUUID()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    if (this.s3) { await this.s3.send(new PutObjectCommand({ Bucket: this.config.getOrThrow('S3_BUCKET'), Key: key, Body: file.buffer, ContentType: file.mimetype })); return { key, buffer: file.buffer, mimetype: file.mimetype }; }
    const dir = join(process.cwd(), this.config.get('LOCAL_UPLOAD_DIR', 'uploads'), ownerId); await mkdir(dir, { recursive: true }); await writeFile(join(process.cwd(), this.config.get('LOCAL_UPLOAD_DIR', 'uploads'), key), file.buffer);
    return { key, buffer: file.buffer, mimetype: file.mimetype };
  }
}
