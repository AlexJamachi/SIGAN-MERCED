import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { InstitucionEntity } from './entities/institucion.entity';
import { MateriaEntity } from './entities/materia.entity';
import { CierreTrimestreEntity } from '../notas/entities/cierre-trimestre.entity';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { CreateMateriaDto, QueryMateriasDto, UpdateInstitucionDto, UpdateMateriaDto } from './dto/institucion.dto';

@Injectable()
export class InstitucionService {
  constructor(
    @InjectRepository(InstitucionEntity) private readonly instRepo: Repository<InstitucionEntity>,
    @InjectRepository(MateriaEntity) private readonly matRepo: Repository<MateriaEntity>,
    @InjectRepository(CierreTrimestreEntity) private readonly cierreRepo: Repository<CierreTrimestreEntity>,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  async getInstitucion() {
    const inst = await this.instRepo.findOne({ where: { id: 'UE-80730166' } });
    if (!inst) throw new NotFoundException('Configuración institucional no inicializada.');
    return inst;
  }

  async updateInstitucion(dto: UpdateInstitucionDto, actor: { nombre: string; rol: string }) {
    const prev = await this.getInstitucion();
    const updated = await this.instRepo.save({ ...prev, ...dto });

    if (dto.directorActual && dto.directorActual !== prev.directorActual) {
      await this.auditoriaService.registrarAuditoria({
        usuario: actor.nombre,
        rol: actor.rol,
        accion: 'CAMBIO_AUTORIDAD_DIRECCION',
        entidad: 'Institucion (U.E. La Merced B)',
        detalle: `Actualización dinámica de Dirección a ${dto.directorActual}.`,
        valorAnterior: { directorActual: prev.directorActual },
        valorNuevo: { directorActual: updated.directorActual },
      });
    }
    return updated;
  }

  async listarMaterias(query: QueryMateriasDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const soloEliminadas = query.soloEliminadas === 'true';

    const [items, total] = await this.matRepo.findAndCount({
      where: soloEliminadas ? { deletedAt: Not(IsNull()) } : undefined,
      withDeleted: soloEliminadas,
      order: { orden: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async createMateria(dto: CreateMateriaDto, actor: { nombre: string; rol: string }) {
    const count = await this.matRepo.count({ withDeleted: true });
    const mat = this.matRepo.create({
      id: `MAT-${String(count + 1).padStart(2, '0')}`,
      orden: count + 1,
      codigo: dto.codigo.trim().toUpperCase(),
      nombre: dto.nombre.trim(),
      nombreCorto: (dto.nombreCorto || dto.nombre).trim(),
      campo: dto.campo,
      horasSemanales: dto.horasSemanales,
      color: dto.color || '#C92A6B',
    });
    const saved = await this.matRepo.save(mat);
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'ALTA_MATERIA_CURRICULAR',
      entidad: `Materia (${saved.codigo})`,
      detalle: `Alta de asignatura: ${saved.nombre}.`,
      valorAnterior: null,
      valorNuevo: { codigo: saved.codigo, horas: saved.horasSemanales },
    });
    return saved;
  }

  async updateMateria(id: string, dto: UpdateMateriaDto, actor: { nombre: string; rol: string }) {
    const mat = await this.matRepo.findOne({ where: { id } });
    if (!mat) throw new NotFoundException('Materia no encontrada.');
    const saved = await this.matRepo.save({ ...mat, ...dto });
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'ACTUALIZAR_MALLA_CURRICULAR',
      entidad: `Materia (${saved.codigo})`,
      detalle: `Edición de asignatura: ${saved.nombre}.`,
      valorAnterior: { nombre: mat.nombre, horas: mat.horasSemanales },
      valorNuevo: { nombre: saved.nombre, horas: saved.horasSemanales },
    });
    return saved;
  }

  async softDeleteMateria(id: string, actor: { nombre: string; rol: string }) {
    await this.matRepo.softDelete(id);
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'BAJA_LOGICA_MATERIA',
      entidad: `Materia (${id})`,
      detalle: 'Eliminación lógica de asignatura conservando calificaciones históricas.',
      valorAnterior: { deletedAt: null },
      valorNuevo: { deletedAt: 'now' },
    });
    return { message: 'Materia dada de baja lógica.' };
  }

  async restoreMateria(id: string, actor: { nombre: string; rol: string }) {
    await this.matRepo.restore(id);
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'RESTAURAR_MATERIA',
      entidad: `Materia (${id})`,
      detalle: 'Restauración de asignatura a la malla activa.',
      valorAnterior: { deletedAt: 'deleted' },
      valorNuevo: { deletedAt: null },
    });
    return { message: 'Materia restaurada.' };
  }

  async getCierres() {
    return this.cierreRepo.find({ order: { periodo: 'ASC' } });
  }

  async toggleCierre(periodo: 'T1' | 'T2' | 'T3', cerrar: boolean, actor: { nombre: string; rol: string }) {
    const cierre = await this.cierreRepo.findOne({ where: { periodo } });
    if (!cierre) throw new NotFoundException('Periodo trimestral no encontrado.');

    cierre.cerrado = Boolean(cerrar);
    cierre.publicado = Boolean(cerrar);
    cierre.fechaCierre = cerrar ? new Date().toISOString().slice(0, 16).replace('T', ' ') : null;
    cierre.cerradoPor = cerrar ? actor.nombre : null;

    const saved = await this.cierreRepo.save(cierre);
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: cerrar ? 'CIERRE_TRIMESTRE' : 'REAPERTURA_TRIMESTRE',
      entidad: `CierreTrimestre (${periodo})`,
      detalle: cerrar
        ? `Cierre oficial de ${cierre.nombre}: bloqueo docente y publicación estudiantil.`
        : `Reapertura excepcional de ${cierre.nombre}.`,
      valorAnterior: { cerrado: !cerrar },
      valorNuevo: { cerrado: Boolean(cerrar) },
    });
    return saved;
  }
}
