import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { InstitucionEntity } from '../institucion/entities/institucion.entity';
import { MateriaEntity } from '../institucion/entities/materia.entity';
import { EstudianteEntity } from '../estudiantes/entities/estudiante.entity';
import { CursoParaleloEntity } from '../estudiantes/entities/curso-paralelo.entity';
import { DocenteEntity } from '../docentes/entities/docente.entity';
import { AsesoriaCursoEntity } from '../docentes/entities/asesoria-curso.entity';
import { CalificacionTrimestralEntity } from '../notas/entities/calificacion-trimestral.entity';
import { CierreTrimestreEntity } from '../notas/entities/cierre-trimestre.entity';
import { JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';

@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(InstitucionEntity) private readonly instRepo: Repository<InstitucionEntity>,
    @InjectRepository(MateriaEntity) private readonly matRepo: Repository<MateriaEntity>,
    @InjectRepository(EstudianteEntity) private readonly estRepo: Repository<EstudianteEntity>,
    @InjectRepository(CursoParaleloEntity) private readonly cursoRepo: Repository<CursoParaleloEntity>,
    @InjectRepository(DocenteEntity) private readonly docRepo: Repository<DocenteEntity>,
    @InjectRepository(AsesoriaCursoEntity) private readonly asesoriaRepo: Repository<AsesoriaCursoEntity>,
    @InjectRepository(CalificacionTrimestralEntity) private readonly califRepo: Repository<CalificacionTrimestralEntity>,
    @InjectRepository(CierreTrimestreEntity) private readonly cierreRepo: Repository<CierreTrimestreEntity>,
  ) {}

  async obtenerMetricas(periodo: 'T1' | 'T2' | 'T3' = 'T2', cursoFiltro = 'Todos') {
    const todosActivos = await this.estRepo.find();
    const eliminadosCount = await this.estRepo.count({ where: { deletedAt: Not(IsNull()) }, withDeleted: true });
    const estudiantes =
      cursoFiltro && cursoFiltro !== 'Todos'
        ? todosActivos.filter((e) => e.cursoId === cursoFiltro)
        : todosActivos;
    const materias = await this.matRepo.find({ order: { orden: 'ASC' } });
    const docentesCount = await this.docRepo.count();
    const cursos = await this.cursoRepo.find();
    const asesorias = await this.asesoriaRepo.find();
    const califs = await this.califRepo.find({ where: { periodo } });
    const califMap = new Map(califs.map((c) => [`${c.estudianteId}__${c.materiaId}`, c]));
    const matMap = new Map(materias.map((m) => [m.id, m]));

    let totalRegistros = 0;
    let aprobados = 0;
    let riesgo = 0;
    let criticos = 0;
    let sumaGlobal = 0;
    const alertasRiesgo = [];

    const promedios = estudiantes.map((est) => {
      let suma = 0;
      let count = 0;
      let reprobadas = 0;
      materias.forEach((m) => {
        const c = califMap.get(`${est.id}__${m.id}`);
        if (!c) return;
        totalRegistros += 1;
        sumaGlobal += c.notaFinal;
        suma += c.notaFinal;
        count += 1;
        if (c.notaFinal >= 51) {
          aprobados += 1;
        } else {
          reprobadas += 1;
          if (c.notaFinal >= 40) riesgo += 1;
          else criticos += 1;
          alertasRiesgo.push({
            id: `${est.id}-${m.id}`,
            estudianteId: est.id,
            rude: est.rude,
            nombre: `${est.apellidos}, ${est.nombres}`,
            cursoId: est.cursoId,
            materiaNombre: matMap.get(m.id)?.nombreCorto || m.nombre,
            nota: c.notaFinal,
            esRiesgoTemprano: c.notaFinal >= 40 && c.notaFinal <= 50,
            dimensionBaja: c.saber <= c.hacer ? 'Reforzar dimensión Saber' : 'Reforzar dimensión Hacer',
          });
        }
      });
      return {
        ...est,
        promedio: count > 0 ? Number((suma / count).toFixed(1)) : 0,
        reprobadas,
      };
    });

    const ordenadosHonor = promedios
      .filter((e) => e.reprobadas === 0)
      .sort((a, b) => b.promedio - a.promedio);
    const uniqueProms = Array.from(new Set(ordenadosHonor.map((e) => e.promedio)));
    const cuadroHonor = ordenadosHonor.slice(0, 8).map((e) => ({
      ...e,
      puesto: uniqueProms.indexOf(e.promedio) + 1,
    }));

    const cursosConDobleAsesor = cursos.filter(
      (c) => asesorias.filter((a) => a.cursoId === c.id).length === 2,
    ).length;

    return {
      totalEstudiantes: todosActivos.length,
      eliminadosCount,
      estudiantesFiltrados: estudiantes.length,
      totalDocentes: docentesCount,
      totalMaterias: materias.length,
      totalParalelos: cursos.length,
      cursosConDobleAsesor,
      tasaAprobacion: totalRegistros > 0 ? Number(((aprobados / totalRegistros) * 100).toFixed(1)) : 100,
      promedioInstitucional: totalRegistros > 0 ? Number((sumaGlobal / totalRegistros).toFixed(1)) : 0,
      distribucionNotas: { total: totalRegistros, aprobados, riesgo, criticos },
      cuadroHonor,
      alertasRiesgo: alertasRiesgo.slice(0, 12),
      totalAlertasCount: alertasRiesgo.length,
      riesgoTempranoCount: alertasRiesgo.filter((a) => a.esRiesgoTemprano).length,
    };
  }

  async obtenerSabanaAsesor(cursoId: string, periodo: 'T1' | 'T2' | 'T3' = 'T2', user: JwtUserPayload) {
    if (user.rol === RolUsuario.ASESOR && user.docenteId) {
      const esAsesor = await this.asesoriaRepo.findOne({ where: { cursoId, docenteId: user.docenteId } });
      if (!esAsesor) {
        throw new ForbiddenException(`No estás designado como asesor del paralelo ${cursoId}.`);
      }
    }

    const curso = await this.cursoRepo.findOne({ where: { id: cursoId } });
    if (!curso) throw new NotFoundException(`Paralelo ${cursoId} no encontrado.`);

    const asesorias = await this.asesoriaRepo.find({ where: { cursoId }, relations: ['docente'], order: { orden: 'ASC' } });
    const materias = await this.matRepo.find({ order: { orden: 'ASC' } });
    const alumnos = await this.estRepo.find({ where: { cursoId }, order: { apellidos: 'ASC', nombres: 'ASC' } });
    const califs = await this.califRepo.find({ where: { cursoId, periodo } });
    const califMap = new Map(califs.map((c) => [`${c.estudianteId}__${c.materiaId}`, c.notaFinal]));

    const filas = alumnos.map((est) => {
      const notasPorMateria: Record<string, number> = {};
      let suma = 0;
      let reprobadasCount = 0;
      materias.forEach((m) => {
        const nota = califMap.get(`${est.id}__${m.id}`) ?? 0;
        notasPorMateria[m.id] = nota;
        suma += nota;
        if (nota < 51) reprobadasCount += 1;
      });
      return {
        estudiante: est,
        notasPorMateria,
        promedio: materias.length > 0 ? Number((suma / materias.length).toFixed(1)) : 0,
        reprobadasCount,
      };
    });

    const uniqueProms = Array.from(new Set(filas.map((f) => f.promedio))).sort((a, b) => b - a);
    return {
      curso,
      asesores: asesorias.map((a) => a.docente).filter(Boolean),
      materias,
      filas: filas.map((f) => ({ ...f, puesto: uniqueProms.indexOf(f.promedio) + 1 })),
    };
  }

  async obtenerBoletin(estudianteId: string, { soloPublicados = false } = {}) {
    const est = await this.estRepo.findOne({ where: { id: estudianteId }, withDeleted: true });
    if (!est) throw new NotFoundException('Estudiante no encontrado.');

    const institucion = await this.instRepo.findOne({ where: { id: 'UE-80730166' } });
    const curso = await this.cursoRepo.findOne({ where: { id: est.cursoId } });
    const asesorias = await this.asesoriaRepo.find({
      where: { cursoId: est.cursoId },
      relations: ['docente'],
      order: { orden: 'ASC' },
    });
    const materias = await this.matRepo.find({ order: { orden: 'ASC' } });
    const cierresList = await this.cierreRepo.find();
    const cierres = Object.fromEntries(cierresList.map((c) => [c.periodo, c]));
    const califs = await this.califRepo.find({ where: { estudianteId: est.id } });
    const califMap = new Map(califs.map((c) => [`${c.materiaId}__${c.periodo}`, c]));

    const detalleMaterias = materias.map((mat) => {
      const t1Vis = !soloPublicados || Boolean(cierres.T1?.publicado);
      const t2Vis = !soloPublicados || Boolean(cierres.T2?.publicado);
      const t3Vis = !soloPublicados || Boolean(cierres.T3?.publicado);

      const n1 = t1Vis ? califMap.get(`${mat.id}__T1`)?.notaFinal ?? null : null;
      const n2 = t2Vis ? califMap.get(`${mat.id}__T2`)?.notaFinal ?? null : null;
      const n3 = t3Vis ? califMap.get(`${mat.id}__T3`)?.notaFinal ?? null : null;

      const valid = [n1, n2, n3].filter((v): v is number => v !== null);
      const promedioAnual = valid.length > 0 ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length) : null;

      return {
        materiaId: mat.id,
        codigo: mat.codigo,
        nombre: mat.nombre,
        campo: mat.campo,
        t1: n1,
        t2: n2,
        t3: n3,
        promedioAnual,
        condicion: promedioAnual === null ? 'PENDIENTE' : promedioAnual >= 51 ? 'APROBADO' : promedioAnual >= 40 ? 'RIESGO' : 'REPROBADO',
      };
    });

    const conProm = detalleMaterias.filter((m) => m.promedioAnual !== null);
    const promedioGeneral =
      conProm.length > 0
        ? (conProm.reduce((a, b) => a + (b.promedioAnual || 0), 0) / conProm.length).toFixed(1)
        : '—';

    const apreciacionAsesor = califs.find((c) => c.apreciacionCualitativa)?.apreciacionCualitativa || '';

    return {
      institucion,
      cierres,
      estudiante: est,
      curso,
      asesores: asesorias.map((a) => a.docente).filter(Boolean),
      materias: detalleMaterias,
      promedioGeneral,
      apreciacionAsesor,
    };
  }

  /**
   * Regla Anti-IDOR obligatoria:
   * El estudianteId se extrae EXCLUSIVAMENTE del token JWT firmado (`user.estudianteId`),
   * jamás desde parámetros URL o body, y solo devuelve trimestres publicados/cerrados.
   */
  async obtenerMiBoletinAntiIdor(user: JwtUserPayload) {
    if (!user?.estudianteId || user.rol !== RolUsuario.ESTUDIANTE) {
      throw new ForbiddenException('Endpoint exclusivo para estudiantes autenticados.');
    }
    return this.obtenerBoletin(user.estudianteId, { soloPublicados: true });
  }
}
