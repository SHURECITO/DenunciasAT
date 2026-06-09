import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { EitherAuthGuard } from '../auth/guards/either-auth.guard';
import { EventsModule } from '../events/events.module';
import { StorageModule } from '@app/storage';
import { DenunciasController } from './denuncias.controller';
import { DenunciasService } from './denuncias.service';
import { DocumentLifecycleService } from './document-lifecycle.service';
import { DocumentServiceClient } from './document-service.client';
import { DemoDocumentServiceClient } from './document-service-demo.client';
import { Denuncia } from './entities/denuncia.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Denuncia]),
    ConfigModule,
    AuthModule,
    StorageModule,
    EventsModule,
  ],
  controllers: [DenunciasController],
  providers: [
    DenunciasService,
    EitherAuthGuard,
    DocumentLifecycleService,
    {
      provide: DocumentServiceClient,
      useFactory: (config: ConfigService, denunciasService: DenunciasService): DocumentServiceClient => {
        if (config.get<boolean>('DEMO_MODE')) {
          return new DemoDocumentServiceClient(denunciasService) as unknown as DocumentServiceClient;
        }
        return new DocumentServiceClient(config);
      },
      inject: [ConfigService, DenunciasService],
    },
  ],
})
export class DenunciasModule {}
