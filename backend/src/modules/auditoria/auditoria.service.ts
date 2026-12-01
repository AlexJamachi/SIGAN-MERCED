import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { LogAccesoEntity } from './entities/log-acceso.entity';
import { BitacoraAuditoriaEntity } from './entities/bitacora-auditoria.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class AuditoriaService {
  constructor(
    @InjectRepository(LogAccesoEntity)
    private readonly accessRepo: Repository<LogAccesoEntity>,
    @InjectRepository(BitacoraAuditoriaEntity)
    private readonly auditRepo: Repository<BitacoraAuditoriaEntity>,
  ) {}

  async registrarAcceso(payload: {
    usuario: string;
    rol: string;
    ip: string;
    evento: 'INGRESO' | 'SALIDA' | 'INTENTO_FALLIDO' | 'BLOQUEO_TEMPORAL';
    browser: string;
  }) {
    const reg = this.accessRepo.create(payload);
    return this.accessRepo.save(reg);
  }

  async registrarAuditoria(payload: {
    usuario: string;
    rol: string;
    ip?: string;
    accion: string;
    entidad: string;
    detalle: string;
    valorAnterior?: Record<string, unknown> | string | null;
    valorNuevo?: Record<string, unknown> | string | null;
  }) {
    const reg = this.auditRepo.create({
      ip: payload.ip || '127.0.0.1',
      ...payload,
    });
    return this.auditRepo.save(reg);
  }

  async listarAccesos(query: PaginationDto) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const search = (query.search || '').trim();

    const where = search
      ? [
          { usuario: ILike(`%${search}%`) },
          { ip: ILike(`%${search}%`) },
          { evento: ILike(`%${search}%`) as never },
          { browser: ILike(`%${search}%`) },
        ]
      : undefined;

    const [items, total] = await this.accessRepo.findAndCount({
      where,
      order: { fechaHora: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  async listarAuditoria(query: PaginationDto) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const search = (query.search || '').trim();

    const where = search
      ? [
          { usuario: ILike(`%${search}%`) },
          { accion: ILike(`%${search}%`) },
          { entidad: ILike(`%${search}%`) },
          { detalle: ILike(`%${search}%`) },
        ]
      : undefined;

    const [items, total] = await this.auditRepo.findAndCount({
      where,
      order: { fecha: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }
}
