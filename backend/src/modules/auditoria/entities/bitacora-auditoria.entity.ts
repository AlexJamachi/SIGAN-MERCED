import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bitacora_auditoria')
export class BitacoraAuditoriaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 140 })
  usuario: string;

  @Column({ length: 30 })
  rol: string;

  @Column({ length: 64, default: '127.0.0.1' })
  ip: string;

  @Column({ length: 80 })
  accion: string;

  @Column({ length: 160 })
  entidad: string;

  @Column({ type: 'text' })
  detalle: string;

  @Column({ name: 'valor_anterior', type: 'jsonb', nullable: true })
  valorAnterior: Record<string, unknown> | string | null;

  @Column({ name: 'valor_nuevo', type: 'jsonb', nullable: true })
  valorNuevo: Record<string, unknown> | string | null;

  @CreateDateColumn({ name: 'fecha' })
  fecha: Date;
}
