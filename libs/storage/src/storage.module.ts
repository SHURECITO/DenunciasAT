import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GcsStorageService } from './gcs-storage.service';
import { DemoGcsStorageService } from './gcs-storage-demo.service';

@Module({
  providers: [
    {
      provide: GcsStorageService,
      useFactory: (config: ConfigService): GcsStorageService => {
        if (config.get<boolean>('DEMO_MODE')) {
          return new DemoGcsStorageService() as unknown as GcsStorageService;
        }
        return new GcsStorageService(config);
      },
      inject: [ConfigService],
    },
  ],
  exports: [GcsStorageService],
})
export class StorageModule {}
