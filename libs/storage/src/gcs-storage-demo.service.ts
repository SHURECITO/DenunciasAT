import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

// Píxel JPEG 1×1 blanco — respuesta mínima válida para downloadBuffer en demo
const DEMO_JPEG_1X1 = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8U' +
    'HRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgN' +
    'DRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIy' +
    'MjL/wAARCAABAAEDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAABgUE/8QAIhAAAQQC' +
    'AgMAAAAAAAAAAAAAAQIDBAUREiExQf/EABUBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFREBAQAA' +
    'AAAAAAAAAAAAAAAAAAn/2gAMAwEAAhEDEQA/AKtXOlWtb1DT6FrGmyajqEkMZka3aGtDd2kk' +
    'fOCcAnA5P2oiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'IiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIi' +
    'D/2Q==',
  'base64',
);

@Injectable()
export class DemoGcsStorageService implements OnModuleInit {
  private readonly logger = new Logger(DemoGcsStorageService.name);

  async onModuleInit() {
    this.logger.warn('GCS en modo DEMO — todas las operaciones de almacenamiento son simuladas');
  }

  async uploadBuffer(
    _bucketName: string,
    objectName: string,
    _buffer: Buffer,
    _contentType?: string,
  ): Promise<string> {
    return objectName;
  }

  async uploadFromUrl(
    _bucketName: string,
    objectName: string,
    _url: string,
    _contentType?: string,
  ): Promise<string> {
    return objectName;
  }

  async downloadBuffer(_bucketName: string, _objectName: string): Promise<Buffer> {
    return DEMO_JPEG_1X1;
  }

  async deleteObject(_bucketName: string, _objectName: string): Promise<void> {
    // no-op
  }

  async objectExists(_bucketName: string, _objectName: string): Promise<boolean> {
    return false;
  }

  async getSignedUrl(bucketName: string, filename: string): Promise<string> {
    return `https://storage.demo/${bucketName}/${filename}?demo=1&expires=never`;
  }

  async getPresignedUrl(bucketName: string, objectName: string, _expirySeconds?: number): Promise<string> {
    return `https://storage.demo/${bucketName}/${objectName}?demo=1&expires=never`;
  }
}
