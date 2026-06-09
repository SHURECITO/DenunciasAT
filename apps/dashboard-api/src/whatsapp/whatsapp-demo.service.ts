import { Injectable } from '@nestjs/common';
import { WhatsappEstado } from './whatsapp.service';

@Injectable()
export class DemoWhatsappService {
  async getEstado(): Promise<{ estado: WhatsappEstado }> {
    return { estado: 'open' };
  }

  async getQr(): Promise<{ qr?: string; disponible: boolean }> {
    return { disponible: false };
  }

  async reconectar(): Promise<{ ok: boolean; mensaje: string }> {
    return { ok: true, mensaje: 'Demo: reconexión simulada. No hay instancia de WhatsApp real.' };
  }
}
