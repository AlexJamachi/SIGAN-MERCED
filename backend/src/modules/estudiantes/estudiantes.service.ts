import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { EstudianteEntity } from './entities/estudiante.entity';
import { CursoParaleloEntity } from './entities/curso-paralelo.entity';
import { AuditoriaService } from '../auditoria/auditoria.service';
import { CreateEstudianteDto, QueryEstudiantesDto, UpdateEstudianteDto } from './dto/estudiantes.dto';

@Injectable()
export class EstudiantesService {
  constructor(
    @InjectRepository(EstudianteEntity) private readonly estRepo: Repository<EstudianteEntity>,
    @InjectRepository(CursoParaleloEntity) private readonly cursoRepo: Repository<CursoParaleloEntity>,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  async listarEstudiantes(query: QueryEstudiantesDto) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const soloEliminados = query.soloEliminados === 'true';

    const qb = this.estRepo.createQueryBuilder('est');
    if (soloEliminados) {
      qb.withDeleted().andWhere('est.deleted_at IS NOT NULL');
    } else {
      qb.andWhere('est.deleted_at IS NULL');
    }

    if (query.cursoId && query.cursoId !== 'Todos') {
      qb.andWhere('est.curso_id = :cursoId', { cursoId: query.cursoId });
    } else if (query.grado && query.grado !== 'Todos') {
      qb.andWhere('est.curso_id LIKE :gradoPrefix', { gradoPrefix: `${query.grado}%` });
    }

    if (query.search?.trim()) {
      const term = `%${query.search.trim()}%`;
      qb.andWhere(
        '(est.apellidos ILIKE :term OR est.nombres ILIKE :term OR est.rude ILIKE :term OR est.ci ILIKE :term)',
        { term },
      );
    }

    qb.orderBy('est.apellidos', 'ASC').addOrderBy('est.nombres', 'ASC');
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async createEstudiante(dto: CreateEstudianteDto, actor: { nombre: string; rol: string }) {
    const dup = await this.estRepo.findOne({ where: { rude: dto.rude.trim() }, withDeleted: true });
    if (dup) throw new ConflictException(`El código RUDE ${dto.rude} ya existe en el padrón.`);

    const curso = await this.cursoRepo.findOne({ where: { id: dto.cursoId } });
    if (!curso) throw new NotFoundException(`Paralelo ${dto.cursoId} no encontrado.`);

    const est = this.estRepo.create({
      id: `EST-${dto.cursoId}-${Date.now().toString().slice(-5)}`,
      ...dto,
      rude: dto.rude.trim(),
      estado: 'Efectivo',
    });
    const saved = await this.estRepo.save(est);

    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'ALTA_ESTUDIANTE_RUDE',
      entidad: `Estudiante (RUDE ${saved.rude})`,
      detalle: `Filiación RUDE de ${saved.apellidos} ${saved.nombres} en ${saved.cursoId}.`,
      valorAnterior: null,
      valorNuevo: { rude: saved.rude, cursoId: saved.cursoId },
    });
    return saved;
  }

  async updateEstudiante(id: string, dto: UpdateEstudianteDto, actor: { nombre: string; rol: string }) {
    const est = await this.estRepo.findOne({ where: { id } });
    if (!est) throw new NotFoundException('Estudiante no encontrado.');
    const saved = await this.estRepo.save({ ...est, ...dto });
    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'ACTUALIZAR_ESTUDIANTE_RUDE',
      entidad: `Estudiante (RUDE ${saved.rude})`,
      detalle: `Actualización de ficha RUDE de ${saved.apellidos} ${saved.nombres}.`,
      valorAnterior: { cursoId: est.cursoId },
      valorNuevo: { cursoId: saved.cursoId },
    });
    return saved;
  }

  async softDeleteEstudiante(id: string, actor: { nombre: string; rol: string }) {
    const est = await this.estRepo.findOne({ where: { id } });
    if (!est) throw new NotFoundException('Estudiante no encontrado.');
    est.estado = 'Baja Lógica (Traslado)';
    await this.estRepo.save(est);
    await this.estRepo.softDelete(id);

    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'ELIMINACION_LOGICA_RUDE',
      entidad: `Estudiante (RUDE ${est.rude})`,
      detalle: `Baja lógica (Soft Delete) de ${est.apellidos} ${est.nombres} sin borrado físico.`,
      valorAnterior: { deletedAt: null, estado: 'Efectivo' },
      valorNuevo: { deletedAt: 'now', estado: est.estado },
    });
    return { message: 'Estudiante dado de baja lógica.' };
  }

  async restoreEstudiante(id: string, actor: { nombre: string; rol: string }) {
    const deleted = await this.estRepo.findOne({ where: { id, deletedAt: Not(IsNull()) }, withDeleted: true });
    if (!deleted) throw new NotFoundException('Estudiante en baja lógica no encontrado.');
    await this.estRepo.restore(id);
    deleted.estado = 'Efectivo';
    deleted.deletedAt = null;
    await this.estRepo.save(deleted);

    await this.auditoriaService.registrarAuditoria({
      usuario: actor.nombre,
      rol: actor.rol,
      accion: 'RESTAURAR_ESTUDIANTE_RUDE',
      entidad: `Estudiante (RUDE ${deleted.rude})`,
      detalle: `Restauración de ficha RUDE de ${deleted.apellidos} ${deleted.nombres}.`,
      valorAnterior: { estado: 'Baja Lógica' },
      valorNuevo: { estado: 'Efectivo' },
    });
    return deleted;
  }

  async importarMasivo(items: CreateEstudianteDto[], actor: { nombre: string; rol: string }) {
    const creados = [];
    for (const dto of items) {
      const exists = await this.estRepo.findOne({ where: { rude: dto.rude.trim() }, withDeleted: true });
      if (!exists) {
        const s = await this.createEstudiante(dto, actor);
        creados.push(s);
      }
    }
    return { importados: creados.length, totalRecibidos: items.length };
  }

  async listarCursos() {
    return this.cursoRepo.find({ order: { grado: 'ASC', paralelo: 'ASC' } });
  }

  async listarAlumnosDeCurso(cursoId: string) {
    return this.estRepo.find({
      where: { cursoId },
      order: { apellidos: 'ASC', nombres: 'ASC' },
    });
  }
}
