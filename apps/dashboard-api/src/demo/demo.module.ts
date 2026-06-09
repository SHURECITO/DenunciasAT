import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Denuncia } from '../denuncias/entities/denuncia.entity';
import { DemoSeedService } from './demo-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([Denuncia])],
  providers: [DemoSeedService],
})
export class DemoModule {}
