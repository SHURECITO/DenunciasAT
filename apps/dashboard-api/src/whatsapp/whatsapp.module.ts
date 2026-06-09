import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { DemoWhatsappService } from './whatsapp-demo.service';

@Module({
  controllers: [WhatsappController],
  providers: [
    {
      provide: WhatsappService,
      useFactory: (config: ConfigService): WhatsappService => {
        if (config.get<boolean>('DEMO_MODE')) {
          return new DemoWhatsappService() as unknown as WhatsappService;
        }
        return new WhatsappService(config);
      },
      inject: [ConfigService],
    },
  ],
})
export class WhatsappModule {}
