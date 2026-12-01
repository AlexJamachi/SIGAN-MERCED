import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CalificacionTrimestralEntity } from './entities/calificacion-trimestral.entity';
import { CierreTrimestreEntity } from './entities/cierre-trimestre.entity';
import { EstudianteEntity } from '../estudiantes/entities/estudiante.entity';
import { DocenteEntity } from '../docentes/entities/docente.entity';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';
import { GuardarApreciacionDto, GuardarCeldaDto, GuardarMatrizDto } from './dto/notas.dto';

@Injectable()
export class NotasService {
  constructor(
    @InjectRepository(CalificacionTrimestralEntity)
    private readonly califRepo: Repository<CalificacionTrimestralEntity>,
    @InjectRepository(CierreTrimestreEntity)
    private readonly cierreRepo: Repository<CierreTrimestreEntity>,
    @InjectRepository(EstudianteEntity)
    private readonly estRepo: Repository<EstudianteEntity>,
    @InjectRepository(DocenteEntity)
    private readonly docRepo: Repository<DocenteEntity>,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  private async verificarPermisoCargaYPeriodo(
    cursoId: string,
    materiaId: string,
    periodo: 'T1' | 'T2' | 'T3',
    user: JwtUserPayload,
  ) {
    const cierre = await this.cierreRepo.findOne({ where: { periodo } });
    if (cierre?.cerrado) {
      throw new ForbiddenException(`El periodo ${periodo} se encuentra CERRADO por Dirección. Edición bloqueada.`);
    }

    if (user.rol !== RolUsuario.DIRECTOR && user.docenteId) {
      const docente = await this.docRepo.findOne({ where: { id: user.docenteId } });
      if (docente) {
        const tieneCurso = (docente.cursosAsignados || []).includes(cursoId);
        const tieneMateria = (docente.materiasAsignadas || []).includes(materiaId);
        if (!tieneCurso || !tieneMateria) {
          throw new ForbiddenException('Solo puedes editar materias y paralelos asignados a tu carga horaria.');
        }
      }
    }
  }

  async obtenerMatriz(cursoId: string, materiaId: string, periodo: 'T1' | 'T2' | 'T3') {
    const alumnos = await this.estRepo.find({
      where: { cursoId },
      order: { apellidos: 'ASC', nombres: 'ASC' },
    });

    const notas = await this.califRepo.find({ where: { cursoId, materiaId, periodo } });
    const notaByEst = new Map(notas.map((n) => [n.estudianteId, n]));

    return alumnos.map((est) => {
      const reg = notaByEst.get(est.id);
      const saber = reg?.saber ?? 0;
      const hacer = reg?.hacer ?? 0;
      const serDecidir = reg?.serDecidir ?? 0;
      const auto = reg?.auto ?? 0;
      const notaFinal = saber + hacer + serDecidir + auto;
      return {
        estudianteId: est.id,
        rude: est.rude,
        nombreCompleto: `${est.apellidos}, ${est.nombres}`,
        cursoId,
        materiaId,
        periodo,
        saber,
        hacer,
        serDecidir,
        auto,
        notaFinal,
        condicion: notaFinal >= 51 ? 'APROBADO' : notaFinal >= 40 ? 'RIESGO' : 'REPROBADO',
      };
    });
  }

  async guardarCelda(dto: GuardarCeldaDto, user: JwtUserPayload) {
    await this.verificarPermisoCargaYPeriodo(dto.cursoId, dto.materiaId, dto.periodo, user);

    const id = `CAL-${dto.estudianteId}__${dto.materiaId}__${dto.periodo}`;
    const prev = await this.califRepo.findOne({ where: { id } });
    const notaFinal = dto.saber + dto.hacer + dto.serDecidir + dto.auto;
    const estado = notaFinal >= 51 ? 'Aprobado' : 'Reprobado';

    const saved = await this.califRepo.save({
      id,
      estudianteId: dto.estudianteId,
      cursoId: dto.cursoId,
      materiaId: dto.materiaId,
      periodo: dto.periodo,
      saber: dto.saber,
      hacer: dto.hacer,
      serDecidir: dto.serDecidir,
      auto: dto.auto,
      notaFinal,
      estado,
    });

    await this.auditoriaService.registrarAuditoria({
      usuario: user.nombre,
      rol: user.rol,
      accion: 'ACTUALIZAR_CALIFICACION',
      entidad: `CalificacionTrimestral (${dto.cursoId} • ${dto.materiaId} • ${dto.periodo})`,
      detalle: `Edición individual para estudiante ${dto.estudianteId}.`,
      valorAnterior: prev ? { notaFinal: prev.notaFinal } : null,
      valorNuevo: { saber: dto.saber, hacer: dto.hacer, serDecidir: dto.serDecidir, auto: dto.auto, notaFinal },
    });

    return saved;
  }

  async guardarMatriz(dto: GuardarMatrizDto, user: JwtUserPayload) {
    await this.verificarPermisoCargaYPeriodo(dto.cursoId, dto.materiaId, dto.periodo, user);

    let cambios = 0;
    for (const row of dto.filas) {
      const id = `CAL-${row.estudianteId}__${dto.materiaId}__${dto.periodo}`;
      const notaFinal = row.saber + row.hacer + row.serDecidir + row.auto;
      const estado = notaFinal >= 51 ? 'Aprobado' : 'Reprobado';
      await this.califRepo.save({
        id,
        estudianteId: row.estudianteId,
        cursoId: dto.cursoId,
        materiaId: dto.materiaId,
        periodo: dto.periodo,
        saber: row.saber,
        hacer: row.hacer,
        serDecidir: row.serDecidir,
        auto: row.auto,
        notaFinal,
        estado,
      });
      cambios += 1;
    }

    await this.auditoriaService.registrarAuditoria({
      usuario: user.nombre,
      rol: user.rol,
      accion: 'ACTUALIZAR_CALIFICACION_LOTE',
      entidad: `CalificacionTrimestral (${dto.cursoId} • ${dto.materiaId} • ${dto.periodo})`,
      detalle: `Guardado matricial en cuaderno pedagógico (${cambios} filas).`,
      valorAnterior: null,
      valorNuevo: { filasProcesadas: cambios },
    });

    return { ok: true, cambiosCount: cambios };
  }

  async guardarApreciacion(dto: GuardarApreciacionDto, user: JwtUserPayload) {
    const notas = await this.califRepo.find({ where: { estudianteId: dto.estudianteId, periodo: dto.periodo || 'T2' } });
    if (notas.length > 0) {
      notas[0].apreciacionCualitativa = dto.apreciacion;
      await this.califRepo.save(notas[0]);
    }

    await this.auditoriaService.registrarAuditoria({
      usuario: user.nombre,
      rol: user.rol,
      accion: 'APRECIACION_ASESORIA',
      entidad: `Estudiante (${dto.estudianteId})`,
      detalle: 'Actualización de apreciación cualitativa de asesoría.',
      valorAnterior: null,
      valorNuevo: { apreciacion: dto.apreciacion },
    });

    return { ok: true, estudianteId: dto.estudianteId, apreciacion: dto.apreciacion };
  }
}
