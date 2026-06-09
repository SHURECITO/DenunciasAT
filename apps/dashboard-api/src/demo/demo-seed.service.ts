import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Denuncia, DenunciaEstado } from '../denuncias/entities/denuncia.entity';

// Radicados fijos con prefijo DEMO para no competir con la secuencia radicado_seq
const DEMO_DENUNCIAS: Partial<Denuncia>[] = [
  {
    radicado: 'DEMO-000001',
    nombreCiudadano: 'Carlos Andrés Restrepo',
    cedula: '71234567',
    telefono: '573001234501',
    ubicacion: 'Calle 45 # 32-12, Barrio Aranjuez',
    barrio: 'Aranjuez',
    comuna: 'Norte',
    descripcion:
      'Hay un hueco de más de un metro en la vía principal del barrio que lleva tres meses sin reparar. Varios vehículos han sufrido daños y un adulto mayor se cayó la semana pasada.',
    descripcionResumen:
      'Hueco de gran tamaño en vía principal del barrio Aranjuez sin reparar desde hace tres meses, causando daños a vehículos y accidentes.',
    estado: DenunciaEstado.RECIBIDA,
    dependenciaAsignada: 'Secretaría de Infraestructura Física',
    esEspecial: false,
    esAnonimo: false,
    origenManual: false,
    documentoRevisado: false,
    documentoGeneradoOk: false,
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      { dependencia: 'Secretaría de Infraestructura Física', respondio: false, fechaRespuesta: null, observacion: null },
    ],
    historialCambios: [],
  },
  {
    radicado: 'DEMO-000002',
    nombreCiudadano: 'ANONIMO',
    cedula: 'ANONIMO',
    telefono: '573009876502',
    ubicacion: 'Carrera 80 # 30A-15, Barrio Belén',
    barrio: 'Belén',
    comuna: 'Belén',
    descripcion:
      'Funcionarios de la curaduria están exigiendo pagos informales para agilizar permisos de construcción. Tengo testigos y capturas de pantalla de los mensajes.',
    descripcionResumen:
      'Denuncia anónima de presunta corrupción en la curaduría: cobros informales para trámites de permisos de construcción.',
    estado: DenunciaEstado.RECIBIDA,
    dependenciaAsignada: 'Secretaría de Evaluación y Control',
    esEspecial: false,
    esAnonimo: true,
    origenManual: false,
    documentoRevisado: false,
    documentoGeneradoOk: false,
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      { dependencia: 'Secretaría de Evaluación y Control', respondio: false, fechaRespuesta: null, observacion: null },
    ],
    historialCambios: [],
  },
  {
    radicado: 'DEMO-000003',
    nombreCiudadano: 'María Lucía Torres Gómez',
    cedula: '43567890',
    telefono: '573015551503',
    ubicacion: 'Transversal 39 # 65-80, Barrio Laureles',
    barrio: 'Laureles',
    comuna: 'Laureles - Estadio',
    descripcion:
      'El parque del barrio Laureles lleva más de seis meses con las luminarias dañadas. En las noches hay robos frecuentes a los residentes que transitan por el sector.',
    descripcionResumen:
      'Luminarias del parque de Laureles averiadas hace seis meses; situación favorece la inseguridad nocturna en el sector.',
    estado: DenunciaEstado.EN_GESTION,
    dependenciaAsignada: 'Empresas Públicas de Medellín (EPM)',
    esEspecial: false,
    esAnonimo: false,
    origenManual: false,
    documentoRevisado: false,
    documentoGeneradoOk: false,
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      { dependencia: 'Empresas Públicas de Medellín (EPM)', respondio: false, fechaRespuesta: null, observacion: null },
    ],
    historialCambios: [
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'RECIBIDA', a: 'EN_GESTION' } },
      },
    ],
  },
  {
    radicado: 'DEMO-000004',
    nombreCiudadano: 'Jorge Iván Lopera Pérez',
    cedula: '98765432',
    telefono: '573023334504',
    ubicacion: 'Calle 107 # 52-30, Barrio Castilla',
    barrio: 'Castilla',
    comuna: 'Castilla',
    descripcion:
      'El colegio del barrio no tiene agua potable desde hace dos semanas. Los niños no pueden lavarse las manos ni usar los baños. La rectora ya puso queja ante EPM pero no han respondido.',
    descripcionResumen:
      'Colegio en Castilla sin servicio de agua potable por dos semanas; afecta condiciones sanitarias básicas de los estudiantes.',
    estado: DenunciaEstado.EN_GESTION,
    dependenciaAsignada: 'Empresas Públicas de Medellín (EPM)',
    esEspecial: false,
    esAnonimo: false,
    origenManual: true,
    documentoRevisado: false,
    documentoGeneradoOk: false,
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      { dependencia: 'Empresas Públicas de Medellín (EPM)', respondio: false, fechaRespuesta: null, observacion: null },
      { dependencia: 'Secretaría de Educación', respondio: false, fechaRespuesta: null, observacion: null },
    ],
    historialCambios: [
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'RECIBIDA', a: 'EN_GESTION' } },
      },
    ],
  },
  {
    radicado: 'DEMO-000005',
    nombreCiudadano: 'Beatriz Elena Suárez',
    cedula: '32145678',
    telefono: '573104445505',
    ubicacion: 'Avenida El Poblado # 10-55, El Poblado',
    barrio: 'El Poblado',
    comuna: 'El Poblado',
    descripcion:
      'Una constructora empezó obras en predio contiguo a mi vivienda sin haber obtenido permiso de construcción. Las vibraciones ya generaron grietas en mi casa. Adjunto fotos de las grietas.',
    descripcionResumen:
      'Construcción ilegal en El Poblado sin licencia genera grietas en vivienda vecina; ciudadana aporta evidencia fotográfica.',
    estado: DenunciaEstado.RADICADA,
    dependenciaAsignada: 'Secretaría de Gobierno y Gestión del Gabinete',
    esEspecial: false,
    esAnonimo: false,
    origenManual: false,
    documentoRevisado: true,
    documentoGeneradoOk: true,
    documentoUrl: 'DEMO-000005.docx',
    documentoGeneradoEn: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      { dependencia: 'Secretaría de Gobierno y Gestión del Gabinete', respondio: false, fechaRespuesta: null, observacion: null },
    ],
    historialCambios: [
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'RECIBIDA', a: 'EN_GESTION' } },
      },
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'EN_GESTION', a: 'RADICADA' } },
      },
    ],
  },
  {
    radicado: 'DEMO-000006',
    nombreCiudadano: 'Ramiro Estrada Montoya',
    cedula: '15678901',
    telefono: '573116556506',
    ubicacion: 'Calle 30 # 65-20, Barrio Robledo',
    barrio: 'Robledo',
    comuna: 'Robledo',
    descripcion:
      'El canal de aguas lluvias del barrio está completamente obstruido con basura desde hace meses. Cada vez que llueve fuerte se inunda toda la manzana y los vecinos pierden enseres.',
    descripcionResumen:
      'Canal de aguas lluvias obstruido en Robledo provoca inundaciones recurrentes con pérdida de bienes para los residentes.',
    estado: DenunciaEstado.RADICADA,
    dependenciaAsignada: 'Empresas Públicas de Medellín (EPM)',
    esEspecial: false,
    esAnonimo: false,
    origenManual: false,
    documentoRevisado: true,
    documentoGeneradoOk: true,
    documentoUrl: 'DEMO-000006.docx',
    documentoGeneradoEn: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      { dependencia: 'Empresas Públicas de Medellín (EPM)', respondio: false, fechaRespuesta: null, observacion: null },
    ],
    historialCambios: [
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'RECIBIDA', a: 'EN_GESTION' } },
      },
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'EN_GESTION', a: 'RADICADA' } },
      },
    ],
  },
  {
    radicado: 'DEMO-000007',
    nombreCiudadano: 'Sandra Milena Ríos',
    cedula: '43112233',
    telefono: '573127667507',
    ubicacion: 'Carrera 45 # 78-90, Barrio Manrique',
    barrio: 'Manrique',
    comuna: 'Manrique',
    descripcion:
      'Denuncio el vertimiento de residuos industriales al río Medellín por parte de una empresa de tintas ubicada en el sector industrial de Manrique. El agua sale con colores extraños y mal olor.',
    descripcionResumen:
      'Empresa de tintas en Manrique vierte residuos industriales al río Medellín; vecinos reportan coloración anormal y olores fuertes.',
    estado: DenunciaEstado.CON_RESPUESTA,
    dependenciaAsignada: 'Área Metropolitana del Valle de Aburrá',
    esEspecial: false,
    esAnonimo: false,
    origenManual: false,
    documentoRevisado: true,
    documentoGeneradoOk: true,
    documentoUrl: 'DEMO-000007.docx',
    documentoGeneradoEn: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      {
        dependencia: 'Área Metropolitana del Valle de Aburrá',
        respondio: true,
        fechaRespuesta: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        observacion: 'Se realizó visita de inspección al predio. Se impuso medida preventiva de suspensión de actividades. Expediente No. AMVA-2026-1234.',
      },
    ],
    historialCambios: [
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'RECIBIDA', a: 'EN_GESTION' } },
      },
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'EN_GESTION', a: 'RADICADA' } },
      },
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'RADICADA', a: 'CON_RESPUESTA' } },
      },
    ],
  },
  {
    radicado: 'DEMO-000008',
    nombreCiudadano: 'Pedro Alonso Cárdenas',
    cedula: '70987654',
    telefono: '573138778508',
    ubicacion: 'Calle 50 # 45-67, Barrio Buenos Aires',
    barrio: 'Buenos Aires',
    comuna: 'Buenos Aires',
    descripcion:
      'Caso urgente de amenazas contra líderes comunitarios del barrio Buenos Aires. Tres líderes de la junta de acción comunal han recibido panfletos con amenazas de muerte en los últimos cinco días.',
    descripcionResumen:
      'Tres líderes comunitarios del barrio Buenos Aires reciben amenazas de muerte mediante panfletos; situación requiere protección inmediata.',
    estado: DenunciaEstado.EN_GESTION,
    dependenciaAsignada: 'Secretaría de Gobierno y Gestión del Gabinete',
    esEspecial: true,
    esAnonimo: false,
    origenManual: true,
    documentoRevisado: false,
    documentoGeneradoOk: false,
    documentoPendiente: false,
    incompleta: false,
    respuestasPorDependencia: [
      { dependencia: 'Secretaría de Gobierno y Gestión del Gabinete', respondio: false, fechaRespuesta: null, observacion: null },
    ],
    historialCambios: [
      {
        usuario: 'admin@denunciasat.co',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        cambios: { estado: { de: 'RECIBIDA', a: 'EN_GESTION' }, nota: 'Caso especial — requiere atención prioritaria' },
      },
    ],
  },
];

@Injectable()
export class DemoSeedService implements OnModuleInit {
  private readonly logger = new Logger(DemoSeedService.name);

  constructor(
    @InjectRepository(Denuncia)
    private readonly denunciasRepo: Repository<Denuncia>,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    if (!this.config.get<boolean>('SEED_DEMO_DATA')) return;

    this.logger.log('SEED_DEMO_DATA activo — verificando denuncias de demo...');
    let creadas = 0;

    for (const datos of DEMO_DENUNCIAS) {
      const existe = await this.denunciasRepo.findOne({
        where: { radicado: datos.radicado },
      });
      if (existe) continue;

      const denuncia = this.denunciasRepo.create(datos);
      await this.denunciasRepo.save(denuncia);
      creadas++;
      this.logger.log(`Denuncia demo creada: ${datos.radicado}`);
    }

    if (creadas === 0) {
      this.logger.log('Denuncias demo ya presentes — sin cambios.');
    } else {
      this.logger.log(`${creadas} denuncia(s) demo creada(s).`);
    }
  }
}
