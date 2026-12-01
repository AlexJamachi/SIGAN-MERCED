import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { DocenteEntity } from './entities/docente.entity';
import { AsesoriaCursoEntity } from './entities/asesoria-curso.entity';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { CreateDocenteDto } from './dto/docentes.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class DocentesService {
  constructor(
    @InjectRepository(DocenteEntity) private readonly docRepo: Repository<DocenteEntity>,
    @InjectRepository(AsesoriaCursoEntity) private readonly asesoriaRepo: Repository<AsesoriaCursoEntity>,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  async listarDocentes(query: PaginationDto & { soloEliminados?: string }) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const soloEliminados = query.soloEliminados === 'true';

    const qb = this.docRepo.createQueryBuilder('doc');
    if (soloEliminados) {
      qb.withDeleted().andWhere('doc.deleted_at IS NOT NULL');
    } else {
      qb.andWhere('doc.deleted_at IS NULL');
    }

    if (query.search?.trim()) {
      const term = `%${query.search.trim()}%`;
      qb.andWhere('(doc.nombres ILIKE :term OR doc.apellidos ILIKE :term OR doc.ci ILIKE :term OR doc.especialidad ILIKE :term)', { term });
    }

    qb.orderBy('doc.apellidos', 'ASC').skip((page - 1) * limit).take(limit);
    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async createDocente(dto: CreateDocenteDto, actor: { nombre: string; rol: string }) {
    const count = await this.docRepo.count({ withDeleted: true });
    const doc = this.docRepo.create({
      id: `DOC-${String(count + 1).padStart(3, '0')}`,
      ...dto,
      materiasAsignadas: dto.materiasAsignadas || ['MAT-07'],
      cursosAsignados: dto.cursosAsignados || ['1A'],
      estado: 'Activo',
    });
    const saved = await this.docRepo.save(doc);
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'ALTA_DOCENTE',
      entidad: `Docente (${saved.ci})`,
      detalle: `Alta docente: Prof. ${saved.nombres} ${saved.apellidos}.`,
      valorAnterior: null,
      valorNuevo: { ci: saved.ci, cargaHoraria: saved.cargaHoraria },
    });
    return saved;
  }

  async updateDocente(id: string, dto: Partial<CreateDocenteDto>, actor: { nombre: string; rol: string }) {
    const doc = await this.docRepo.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Docente no encontrado.');
    const saved = await this.docRepo.save({ ...doc, ...dto });
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'EDITAR_DOCENTE',
      entidad: `Docente (${saved.ci})`,
      detalle: `Actualización de ficha y carga de Prof. ${saved.nombres} ${saved.apellidos}.`,
      valorAnterior: { cargaHoraria: doc.cargaHoraria },
      valorNuevo: { cargaHoraria: saved.cargaHoraria },
    });
    return saved;
  }

  async softDeleteDocente(id: string, actor: { nombre: string; rol: string }) {
    const doc = await this.docRepo.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Docente no encontrado.');
    doc.estado = 'Baja Lógica';
    await this.docRepo.save(doc);
    await this.docRepo.softDelete(id);
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'BAJA_LOGICA_DOCENTE',
      entidad: `Docente (${doc.ci})`,
      detalle: `Eliminación lógica de Prof. ${doc.nombres} ${doc.apellidos}.`,
      valorAnterior: { estado: 'Activo' },
      valorNuevo: { estado: 'Baja Lógica' },
    });
    return { message: 'Docente dado de baja lógica.' };
  }

  async restoreDocente(id: string, actor: { nombre: string; rol: string }) {
    const doc = await this.docRepo.findOne({ where: { id, deletedAt: Not(IsNull()) }, withDeleted: true });
    if (!doc) throw new NotFoundException('Docente eliminado no encontrado.');
    await this.docRepo.restore(id);
    doc.estado = 'Activo';
    doc.deletedAt = null;
    await this.docRepo.save(doc);
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'RESTAURAR_DOCENTE',
      entidad: `Docente (${doc.ci})`,
      detalle: `Reactivación de Prof. ${doc.nombres} ${doc.apellidos}.`,
      valorAnterior: { estado: 'Baja Lógica' },
      valorNuevo: { estado: 'Activo' },
    });
    return doc;
  }

  async listarAsesorias() {
    return this.asesoriaRepo.find({ relations: ['docente', 'curso'], order: { cursoId: 'ASC', orden: 'ASC' } });
  }

  async asignarAsesoresCurso(cursoId: string, docentesIds: string[], actor: { nombre: string; rol: string }) {
    const unique = Array.from(new Set(docentesIds.filter(Boolean)));
    if (unique.length < 1 || unique.length > 2) {
      throw new BadRequestException('Cada paralelo admite mínimo 1 y máximo 2 docentes asesores distintos.');
    }

    await this.asesoriaRepo.delete({ cursoId });
    const registros = unique.map((docenteId, idx) =>
      this.asesoriaRepo.create({ cursoId, docenteId, orden: idx + 1 }),
    );
    const saved = await this.asesoriaRepo.save(registros);

    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'ASIGNACION_ASESORIA',
      entidad: `AsesoriaCurso (${cursoId})`,
      detalle: `Asignación de ${unique.length}/2 docente(s) asesor(es) en ${cursoId}.`,
      valorAnterior: null,
      valorNuevo: { cursoId, asesoresIds: unique },
    });

    return saved;
  }
}
