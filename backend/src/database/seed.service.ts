import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { InstitucionEntity } from '../modules/institucion/entities/institucion.entity';
import { MateriaEntity } from '../modules/institucion/entities/materia.entity';
import { CierreTrimestreEntity } from '../modules/notas/entities/cierre-trimestre.entity';
import { CursoParaleloEntity } from '../modules/estudiantes/entities/curso-paralelo.entity';
import { EstudianteEntity } from '../modules/estudiantes/entities/estudiante.entity';
import { DocenteEntity } from '../modules/docentes/entities/docente.entity';
import { AsesoriaCursoEntity } from '../modules/docentes/entities/asesoria-curso.entity';
import { CalificacionTrimestralEntity } from '../modules/notas/entities/calificacion-trimestral.entity';
import { UsuarioEntity } from '../modules/auth/entities/usuario.entity';
import { LogAccesoEntity } from '../modules/auditoria/entities/log-acceso.entity';
import { BitacoraAuditoriaEntity } from '../modules/auditoria/entities/bitacora-auditoria.entity';
import { RolUsuario } from '../common/enums/rol.enum';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(InstitucionEntity) private readonly instRepo: Repository<InstitucionEntity>,
    @InjectRepository(MateriaEntity) private readonly matRepo: Repository<MateriaEntity>,
    @InjectRepository(CierreTrimestreEntity) private readonly cierreRepo: Repository<CierreTrimestreEntity>,
    @InjectRepository(CursoParaleloEntity) private readonly cursoRepo: Repository<CursoParaleloEntity>,
    @InjectRepository(EstudianteEntity) private readonly estRepo: Repository<EstudianteEntity>,
    @InjectRepository(DocenteEntity) private readonly docRepo: Repository<DocenteEntity>,
    @InjectRepository(AsesoriaCursoEntity) private readonly asesoriaRepo: Repository<AsesoriaCursoEntity>,
    @InjectRepository(CalificacionTrimestralEntity) private readonly califRepo: Repository<CalificacionTrimestralEntity>,
    @InjectRepository(UsuarioEntity) private readonly userRepo: Repository<UsuarioEntity>,
    @InjectRepository(LogAccesoEntity) private readonly accessRepo: Repository<LogAccesoEntity>,
    @InjectRepository(BitacoraAuditoriaEntity) private readonly auditRepo: Repository<BitacoraAuditoriaEntity>,
  ) {}

  async onModuleInit() {
    if (process.env.SKIP_AUTO_SEED === 'true') return;
    await this.runSeed();
  }

  async runSeed() {
    await this.instRepo.manager.query('SELECT pg_advisory_lock(80730166)');
    try {
      await this.executeSeed();
    } finally {
      await this.instRepo.manager.query('SELECT pg_advisory_unlock(80730166)');
    }
  }

  private async executeSeed() {
    const existingInst = await this.instRepo.findOne({ where: { id: 'UE-80730166' } });
    if (existingInst) {
      this.logger.log('Seed inicial de U.E. La Merced B ya presente en PostgreSQL.');
      return;
    }

    this.logger.log('Ejecutando seed inicial de SIGAN-MERCED (U.E. La Merced B)...');

    await this.instRepo.save({
      id: 'UE-80730166',
      nombre: 'Unidad Educativa "La Merced B"',
      nombreCorto: 'U.E. La Merced B',
      objetivoSistema:
        'Gestionar de forma integral y centralizada el padrón estudiantil RUDE, las calificaciones trimestrales, el seguimiento de asesorías de curso y la emisión de libretas electrónicas de nivel secundario en la Unidad Educativa "La Merced B".',
      codigoRue: '80730166',
      codigoEdificioEscolar: '80730052',
      turno: 'Tarde',
      nivel: 'Secundaria Comunitaria Productiva',
      modalidad: 'Humanístico Regular (Ley N° 070)',
      distritoEducativo: 'La Paz - 3',
      macrodistrito: 'Periférica',
      zona: 'Zona Villa La Merced',
      direccion: 'Calle 4, entre Av. Periférica y Av. Costanera, Zona Villa La Merced',
      latitud: -16.46632,
      longitud: -68.119,
      coordenadasDMS: '16° 27\' 59" S, 68° 07\' 08" O',
      directorActual: 'Lic. Nelson Boris Monzón',
      cargoAutoridad: 'Director Institucional en Ejercicio',
      resolucionMinisterial: 'R.M. N° 0001/2026 — Subsistema de Educación Regular',
      gestionActiva: 2026,
      notaMinimaAprobacion: 51,
    });

    await this.cierreRepo.save([
      {
        periodo: 'T1',
        nombre: '1er Trimestre',
        cerrado: true,
        publicado: true,
        fechaCierre: '2026-05-15 18:15',
        cerradoPor: 'Lic. Nelson Boris Monzón',
      },
      { periodo: 'T2', nombre: '2do Trimestre', cerrado: false, publicado: false, fechaCierre: null, cerradoPor: null },
      { periodo: 'T3', nombre: '3er Trimestre', cerrado: false, publicado: false, fechaCierre: null, cerradoPor: null },
    ]);

    const materiasSeed = [
      { id: 'MAT-01', orden: 1, codigo: 'COM-LEN', nombre: 'Comunicación y Lenguajes (Lengua Castellana y Originaria)', nombreCorto: 'Com. y Lenguajes', campo: 'Comunidad y Sociedad', horasSemanales: 5, color: '#C92A6B' },
      { id: 'MAT-02', orden: 2, codigo: 'LEN-EXT', nombre: 'Lengua Extranjera (Inglés)', nombreCorto: 'Inglés', campo: 'Comunidad y Sociedad', horasSemanales: 3, color: '#3B82F6' },
      { id: 'MAT-03', orden: 3, codigo: 'CIE-SOC', nombre: 'Ciencias Sociales', nombreCorto: 'Ciencias Sociales', campo: 'Comunidad y Sociedad', horasSemanales: 4, color: '#F59E0B' },
      { id: 'MAT-04', orden: 4, codigo: 'EDU-FIS', nombre: 'Educación Física y Deportes', nombreCorto: 'Educación Física', campo: 'Comunidad y Sociedad', horasSemanales: 2, color: '#06B6D4' },
      { id: 'MAT-05', orden: 5, codigo: 'EDU-MUS', nombre: 'Educación Musical', nombreCorto: 'Educación Musical', campo: 'Comunidad y Sociedad', horasSemanales: 2, color: '#EC4899' },
      { id: 'MAT-06', orden: 6, codigo: 'ART-PLA', nombre: 'Artes Plásticas y Visuales', nombreCorto: 'Artes Plásticas', campo: 'Comunidad y Sociedad', horasSemanales: 2, color: '#A855F7' },
      { id: 'MAT-07', orden: 7, codigo: 'MAT-GEN', nombre: 'Matemática', nombreCorto: 'Matemática', campo: 'Ciencia, Tecnología y Producción', horasSemanales: 5, color: '#A81C57' },
      { id: 'MAT-08', orden: 8, codigo: 'TEC-GEN', nombre: 'Técnica Tecnológica General', nombreCorto: 'Técnica Tecnológica', campo: 'Ciencia, Tecnología y Producción', horasSemanales: 4, color: '#E64E8C' },
      { id: 'MAT-09', orden: 9, codigo: 'BIO-GEO', nombre: 'Ciencias Naturales: Biología - Geografía', nombreCorto: 'Biología - Geografía', campo: 'Vida, Tierra y Territorio', horasSemanales: 4, color: '#10B981' },
      { id: 'MAT-10', orden: 10, codigo: 'FIS-GEN', nombre: 'Ciencias Naturales: Física', nombreCorto: 'Física', campo: 'Vida, Tierra y Territorio', horasSemanales: 3, color: '#14B8A6' },
      { id: 'MAT-11', orden: 11, codigo: 'QUI-GEN', nombre: 'Ciencias Naturales: Química', nombreCorto: 'Química', campo: 'Vida, Tierra y Territorio', horasSemanales: 3, color: '#0D9488' },
      { id: 'MAT-12', orden: 12, codigo: 'COS-FIL', nombre: 'Cosmovisiones, Filosofía y Psicología', nombreCorto: 'Filosofía y Psicología', campo: 'Cosmos y Pensamiento', horasSemanales: 2, color: '#8B5CF6' },
      { id: 'MAT-13', orden: 13, codigo: 'VAL-ESP', nombre: 'Valores, Espiritualidad y Religiones', nombreCorto: 'Valores y Religiones', campo: 'Cosmos y Pensamiento', horasSemanales: 2, color: '#F43F5E' },
      { id: 'MAT-14', orden: 14, codigo: 'ORI-HUM', nombre: 'Orientación / Taller de Apoyo Humanístico', nombreCorto: 'Orientación Humanística', campo: 'Formación Humanística', horasSemanales: 2, color: '#FBBF24' },
    ];
    await this.matRepo.save(materiasSeed);

    const cursosSeed = [];
    for (let grado = 1; grado <= 6; grado++) {
      for (const par of ['A', 'B', 'C']) {
        const id = `${grado}${par}`;
        const pab = grado <= 2 ? 'A' : grado <= 4 ? 'B' : 'C';
        cursosSeed.push({
          id,
          grado,
          paralelo: par,
          nombre: `${grado}° de Secundaria ${par}`,
          aula: `Pabellón ${pab} - ${grado}0${par === 'A' ? 1 : par === 'B' ? 2 : 3}`,
        });
      }
    }
    await this.cursoRepo.save(cursosSeed);

    const docentesSeed = [
      { id: 'DOC-001', ci: '6048123-LP', rda: '1048291', nombres: 'Patricia Roxana', apellidos: 'Vargas Choque', especialidad: 'Matemática y Física Secundaria', email: 'p.vargas@lamercedb.edu.bo', telefono: '76501928', materiasAsignadas: ['MAT-07', 'MAT-10'], cursosAsignados: ['3A', '3B', '4A', '4B', '5A', '6A'], cargaHoraria: 96, estado: 'Activo' },
      { id: 'DOC-002', ci: '4390124-LP', rda: '1029384', nombres: 'Javier Gonzalo', apellidos: 'Paredes Mamani', especialidad: 'Química y Biología - Geografía', email: 'j.paredes@lamercedb.edu.bo', telefono: '70194820', materiasAsignadas: ['MAT-09', 'MAT-11'], cursosAsignados: ['4A', '4B', '4C', '5A', '5B', '6A'], cargaHoraria: 96, estado: 'Activo' },
      { id: 'DOC-003', ci: '5910283-LP', rda: '1092831', nombres: 'Claudia Ximena', apellidos: 'Torrez Aguilar', especialidad: 'Comunicación y Lenguajes', email: 'c.torrez@lamercedb.edu.bo', telefono: '73204918', materiasAsignadas: ['MAT-01', 'MAT-14'], cursosAsignados: ['1A', '2A', '3A', '4A', '4B', '5A'], cargaHoraria: 88, estado: 'Activo' },
      { id: 'DOC-004', ci: '5820194-LP', rda: '1102938', nombres: 'Gabriela Lucía', apellidos: 'Aramayo Morales', especialidad: 'Lengua Extranjera (Inglés)', email: 'g.aramayo@lamercedb.edu.bo', telefono: '72591038', materiasAsignadas: ['MAT-02'], cursosAsignados: ['1A', '1B', '2A', '3A', '4A', '5A', '6A'], cargaHoraria: 84, estado: 'Activo' },
      { id: 'DOC-005', ci: '5129840-LP', rda: '1038472', nombres: 'Carlos Alberto', apellidos: 'Mendoza Quispe', especialidad: 'Ciencias Sociales e Historia', email: 'c.mendoza@lamercedb.edu.bo', telefono: '72091432', materiasAsignadas: ['MAT-03'], cursosAsignados: ['2A', '2B', '3A', '3C', '4A', '5C', '6B'], cargaHoraria: 88, estado: 'Activo' },
      { id: 'DOC-006', ci: '6829104-LP', rda: '1084729', nombres: 'René Marcelo', apellidos: 'Callisaya Huanca', especialidad: 'Biología - Geografía', email: 'r.callisaya@lamercedb.edu.bo', telefono: '78910243', materiasAsignadas: ['MAT-09'], cursosAsignados: ['1A', '1B', '1C', '2A', '2B', '2C', '3A'], cargaHoraria: 84, estado: 'Activo' },
    ];
    await this.docRepo.save(docentesSeed);

    await this.asesoriaRepo.save([
      { cursoId: '4A', docenteId: 'DOC-002', orden: 1 },
      { cursoId: '4A', docenteId: 'DOC-003', orden: 2 },
      { cursoId: '3A', docenteId: 'DOC-001', orden: 1 },
      { cursoId: '3A', docenteId: 'DOC-005', orden: 2 },
      { cursoId: '5B', docenteId: 'DOC-002', orden: 1 },
      { cursoId: '1A', docenteId: 'DOC-006', orden: 1 },
    ]);

    const estudiantesSeed = [
      { id: 'EST-4A-01', rude: '807301662026041', ci: '10928374-LP', apellidos: 'Alarcón Quispe', nombres: 'Jhoel Carlos', cursoId: '4A', fechaNacimiento: '2010-04-15', genero: 'M', tutorNombre: 'Rubén Alarcón', tutorParentesco: 'Padre', tutorTelefono: '71528394', estado: 'Efectivo', perfilBase: 91 },
      { id: 'EST-4A-02', rude: '807301662026042', ci: '11827364-LP', apellidos: 'Condori Mamani', nombres: 'Erika Belén', cursoId: '4A', fechaNacimiento: '2010-08-22', genero: 'F', tutorNombre: 'Rosario Mamani', tutorParentesco: 'Madre', tutorTelefono: '72039485', estado: 'Efectivo', perfilBase: 97 },
      { id: 'EST-4A-03', rude: '807301662026043', ci: '12837465-LP', apellidos: 'Flores Choque', nombres: 'Bryan Kevin', cursoId: '4A', fechaNacimiento: '2010-02-11', genero: 'M', tutorNombre: 'Mario Flores', tutorParentesco: 'Padre', tutorTelefono: '73456789', estado: 'Efectivo', perfilBase: 73 },
      { id: 'EST-4A-04', rude: '807301662026044', ci: '11928340-LP', apellidos: 'Gutiérrez Tarqui', nombres: 'Melany Ross', cursoId: '4A', fechaNacimiento: '2010-06-19', genero: 'F', tutorNombre: 'Virginia Tarqui', tutorParentesco: 'Madre', tutorTelefono: '74519283', estado: 'Efectivo', perfilBase: 86 },
      { id: 'EST-4A-05', rude: '807301662026045', ci: '10748392-LP', apellidos: 'Huanca Apaza', nombres: 'Rodrigo Gabriel', cursoId: '4A', fechaNacimiento: '2010-11-30', genero: 'M', tutorNombre: 'Humberto Huanca', tutorParentesco: 'Padre', tutorTelefono: '75678901', estado: 'Efectivo', perfilBase: 46 },
      { id: 'EST-4A-06', rude: '807301662026046', ci: '13948576-LP', apellidos: 'Jamachi Mendoza', nombres: 'Adriana Paz', cursoId: '4A', fechaNacimiento: '2010-03-18', genero: 'F', tutorNombre: 'Patricia Mendoza', tutorParentesco: 'Madre', tutorTelefono: '72345678', estado: 'Efectivo', perfilBase: 95 },
      { id: 'EST-4A-09', rude: '807301662026049', ci: '10839201-LP', apellidos: 'Quispe Ramos', nombres: 'Cristian David', cursoId: '4A', fechaNacimiento: '2010-12-05', genero: 'M', tutorNombre: 'Fernando Quispe', tutorParentesco: 'Padre', tutorTelefono: '78901234', estado: 'Efectivo', perfilBase: 48 },
      { id: 'EST-4A-12', rude: '807301662026052', ci: '13763111-LP', apellidos: 'Colque Paucara', nombres: 'Klever Calet', cursoId: '4A', fechaNacimiento: '2006-11-22', genero: 'M', tutorNombre: 'Beatriz Laura', tutorParentesco: 'Tío / Apoderado', tutorTelefono: '70000000', estado: 'Efectivo', perfilBase: 99 },
      { id: 'EST-4A-11', rude: '807301662026051', ci: '11482910-LP', apellidos: 'Choquehuanca Laura', nombres: 'Iván Mauricio', cursoId: '4A', fechaNacimiento: '2010-01-24', genero: 'M', tutorNombre: 'Beatriz Laura', tutorParentesco: 'Madre', tutorTelefono: '71920384', estado: 'Baja Lógica (Traslado)', perfilBase: 71, deletedAt: new Date('2026-04-18T15:20:00Z') },
    ];
    await this.estRepo.save(estudiantesSeed);

    const califs = [];
    for (const est of estudiantesSeed) {
      for (let mIdx = 0; mIdx < materiasSeed.length; mIdx++) {
        const mat = materiasSeed[mIdx];
        for (const per of ['T1', 'T2', 'T3'] as const) {
          let target = est.perfilBase;
          if (est.perfilBase <= 50 && (mat.id === 'MAT-07' || mat.id === 'MAT-10')) {
            target = per === 'T3' ? 53 : est.perfilBase;
          } else if (est.perfilBase <= 50) {
            target = 62;
          }
          const saber = Math.min(35, Math.round(target * 0.35));
          const hacer = Math.min(35, Math.round(target * 0.35));
          const serDecidir = Math.min(20, Math.round(target * 0.2));
          const auto = Math.min(10, Math.max(0, target - (saber + hacer + serDecidir)));
          const notaFinal = saber + hacer + serDecidir + auto;
          califs.push({
            id: `CAL-${est.id}__${mat.id}__${per}`,
            estudianteId: est.id,
            cursoId: est.cursoId,
            materiaId: mat.id,
            periodo: per,
            saber,
            hacer,
            serDecidir,
            auto,
            notaFinal,
            estado: notaFinal >= 51 ? 'Aprobado' : 'Reprobado',
          });
        }
      }
    }
    await this.califRepo.save(califs);

    const hash = bcrypt.hashSync('Merced#2026', 10);
    await this.userRepo.save([
      { id: 'USR-001', nombre: 'Lic. Nelson Boris Monzón', correo: 'direccion@lamercedb.edu.bo', ci: '3481920-LP', rol: RolUsuario.DIRECTOR, passwordHash: hash, fortalezaClave: 'Fuerte' },
      { id: 'USR-002', nombre: 'Lic. Carmen Rosa Quispe Choque', correo: 'secretaria@lamercedb.edu.bo', ci: '4910284-LP', rol: RolUsuario.SECRETARIA, passwordHash: hash, fortalezaClave: 'Fuerte' },
      { id: 'USR-003', nombre: 'Prof. Patricia Roxana Vargas Choque', correo: 'p.vargas@lamercedb.edu.bo', ci: '6048123-LP', rol: RolUsuario.DOCENTE, docenteId: 'DOC-001', passwordHash: hash, fortalezaClave: 'Fuerte' },
      { id: 'USR-004', nombre: 'Prof. Javier Gonzalo Paredes Mamani', correo: 'j.paredes@lamercedb.edu.bo', ci: '4390124-LP', rol: RolUsuario.ASESOR, docenteId: 'DOC-002', passwordHash: hash, fortalezaClave: 'Fuerte' },
    ]);

    await this.accessRepo.save({
      usuario: 'Lic. Nelson Boris Monzón (direccion@lamercedb.edu.bo)',
      rol: 'DIRECTOR',
      ip: '192.168.10.14',
      evento: 'INGRESO',
      browser: 'Chrome / Windows',
    });

    await this.auditRepo.save({
      usuario: 'Lic. Nelson Boris Monzón',
      rol: 'DIRECTOR',
      ip: '192.168.10.14',
      accion: 'SEED_INICIAL',
      entidad: 'U.E. La Merced B (80730166)',
      detalle: 'Inicialización de malla Ley 070, 18 paralelos y cuentas RBAC con Bcrypt.',
      valorAnterior: null,
      valorNuevo: { paralelos: 18, materias: 14 },
    });

    this.logger.log('Seed de SIGAN-MERCED completado exitosamente.');
  }
}
