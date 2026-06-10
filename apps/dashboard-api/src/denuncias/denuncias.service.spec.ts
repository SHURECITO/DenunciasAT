import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { DenunciasService } from './denuncias.service';
import { Denuncia, DenunciaEstado } from './entities/denuncia.entity';
import { EventsGateway } from '../events/events.gateway';
import { GcsStorageService } from '@app/storage';

const mockRepo = {
  findOne: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockDataSource = {
  createQueryRunner: jest.fn().mockReturnValue({
    connect: jest.fn(),
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    rollbackTransaction: jest.fn(),
    release: jest.fn(),
    manager: { save: jest.fn() },
    query: jest.fn().mockResolvedValue([{ seq: '1' }]),
  }),
};

const mockEventsGateway = {
  emitCambioEstado: jest.fn(),
  emitDocumentoListo: jest.fn(),
  emitNuevaDenuncia: jest.fn(),
};

describe('DenunciasService — updateEstado (máquina de estados)', () => {
  let service: DenunciasService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DenunciasService,
        { provide: getRepositoryToken(Denuncia), useValue: mockRepo },
        { provide: DataSource, useValue: mockDataSource },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('') } },
        { provide: EventsGateway, useValue: mockEventsGateway },
        { provide: GcsStorageService, useValue: { getSignedUrl: jest.fn() } },
      ],
    }).compile();

    service = module.get<DenunciasService>(DenunciasService);
  });

  it('debe rechazar retroceso de estado (EN_GESTION → RECIBIDA)', async () => {
    mockRepo.findOne.mockResolvedValue({
      id: 1,
      radicado: 'DAT-000001',
      estado: DenunciaEstado.EN_GESTION,
      historialCambios: [],
      documentoRevisado: false,
    });

    await expect(
      service.updateEstado(1, { estado: DenunciaEstado.RECIBIDA }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.updateEstado(1, { estado: DenunciaEstado.RECIBIDA }),
    ).rejects.toThrow('retroceder');

    expect(mockRepo.save).not.toHaveBeenCalled();
  });

  it('debe rechazar RADICADA si documentoRevisado=false y permitirla si es true', async () => {
    const denunciaBase = {
      id: 2,
      radicado: 'DAT-000002',
      estado: DenunciaEstado.EN_GESTION,
      historialCambios: [],
      telefono: null,
    };

    // Sin revisar → BadRequestException
    mockRepo.findOne.mockResolvedValue({ ...denunciaBase, documentoRevisado: false });
    await expect(
      service.updateEstado(2, { estado: DenunciaEstado.RADICADA }),
    ).rejects.toThrow(BadRequestException);
    expect(mockRepo.save).not.toHaveBeenCalled();

    // Con revisado → avanza y persiste
    const denunciaRevisada = { ...denunciaBase, documentoRevisado: true };
    mockRepo.findOne.mockResolvedValue(denunciaRevisada);
    mockRepo.save.mockResolvedValue({ ...denunciaRevisada, estado: DenunciaEstado.RADICADA });

    const resultado = await service.updateEstado(2, { estado: DenunciaEstado.RADICADA });

    expect(mockRepo.save).toHaveBeenCalledTimes(1);
    expect(resultado.estado).toBe(DenunciaEstado.RADICADA);
    expect(mockEventsGateway.emitCambioEstado).toHaveBeenCalledWith(
      2,
      DenunciaEstado.EN_GESTION,
      DenunciaEstado.RADICADA,
    );
  });
});
