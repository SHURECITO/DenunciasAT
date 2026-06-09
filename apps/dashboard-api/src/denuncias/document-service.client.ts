import { HttpException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { GenerarManualDto } from './dto/generar-manual.dto';

@Injectable()
export class DocumentServiceClient {
  private readonly logger = new Logger(DocumentServiceClient.name);
  private readonly docServiceUrl: string;
  private readonly headers: Record<string, string>;

  constructor(config: ConfigService) {
    this.docServiceUrl = config.get<string>('DOCUMENT_SERVICE_URL', 'http://document-service:3004');
    const scoped = config.get<string>('DASHBOARD_TO_DOCUMENT_KEY', '').trim();
    const fallback = config.get<string>('DASHBOARD_API_INTERNAL_KEY', '').trim();
    this.headers = {
      'x-internal-key': scoped || fallback,
      'x-internal-service': 'dashboard',
    };
  }

  /** Fire-and-forget — dispara clasificación + generación, no bloquea al llamador. */
  generarDesdeDescripcion(
    denunciaId: number,
    descripcion: string,
    ubicacion: string,
    barrio: string | undefined,
    esEspecial: boolean,
    generarDocumento: boolean,
  ): void {
    axios
      .post(
        `${this.docServiceUrl}/generar-desde-descripcion`,
        { denunciaId, descripcion, ubicacion, barrio, esEspecial, generarDocumento },
        { headers: this.headers },
      )
      .catch(() => {});
  }

  /** Fire-and-forget — reintenta la generación de un documento ya existente. */
  generar(id: number): void {
    this.logger.log(`Disparando generación de documento para denuncia #${id} → ${this.docServiceUrl}`);
    axios
      .post(`${this.docServiceUrl}/generar/${id}`, {}, { headers: this.headers })
      .catch((err: Error & { code?: string }) => {
        this.logger.error(
          `No se pudo contactar document-service para denuncia #${id}: ${err.code ?? ''} ${err.message}`,
        );
      });
  }

  /** Awaited — proxy directo hacia document-service; lanza HttpException si falla. */
  async generarManual(body: GenerarManualDto): Promise<unknown> {
    try {
      const res = await axios.post(
        `${this.docServiceUrl}/generar-desde-descripcion`,
        body,
        { headers: this.headers },
      );
      return res.data;
    } catch (e: any) {
      throw new HttpException(
        e.response?.data?.message || 'Error en document-service',
        e.response?.status || 500,
      );
    }
  }
}
