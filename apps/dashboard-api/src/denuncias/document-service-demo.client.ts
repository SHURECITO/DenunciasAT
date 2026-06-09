import { Injectable, Logger } from '@nestjs/common';
import { DenunciasService } from './denuncias.service';
import { GenerarManualDto } from './dto/generar-manual.dto';

@Injectable()
export class DemoDocumentServiceClient {
  private readonly logger = new Logger(DemoDocumentServiceClient.name);

  constructor(private readonly denunciasService: DenunciasService) {}

  private simularGeneracion(denunciaId: number): void {
    setTimeout(async () => {
      try {
        const denuncia = await this.denunciasService.findOne(denunciaId);
        await this.denunciasService.update(denunciaId, {
          documentoGeneradoOk: true,
          documentoUrl: `${denuncia.radicado}.docx`,
          documentoPendiente: false,
        });
        this.logger.log(`Demo: documento simulado para denuncia #${denunciaId} (${denuncia.radicado})`);
      } catch (err) {
        this.logger.warn(
          `Demo: no se pudo simular documento para #${denunciaId}: ${(err as Error).message}`,
        );
      }
    }, 200);
  }

  generarDesdeDescripcion(
    denunciaId: number,
    _descripcion: string,
    _ubicacion: string,
    _barrio: string | undefined,
    _esEspecial: boolean,
    _generarDocumento: boolean,
  ): void {
    this.simularGeneracion(denunciaId);
  }

  generar(id: number): void {
    this.simularGeneracion(id);
  }

  async generarManual(body: GenerarManualDto): Promise<unknown> {
    const denuncia = await this.denunciasService.findOne(body.denunciaId);
    await this.denunciasService.update(body.denunciaId, {
      documentoGeneradoOk: true,
      documentoUrl: `${denuncia.radicado}.docx`,
      documentoPendiente: false,
    });
    this.logger.log(`Demo: generarManual simulado para denuncia #${body.denunciaId} (${denuncia.radicado})`);
    return { ok: true, demo: true };
  }
}
