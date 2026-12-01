import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('logs_acceso')
export class LogAccesoEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 180 })
  usuario: string;

  @Column({ length: 30 })
  rol: string;

  @Column({ length: 64 })
  ip: string;

  @Column({ length: 30 })
  evento: 'INGRESO' | 'SALIDA' | 'INTENTO_FALLIDO' | 'BLOQUEO_TEMPORAL';

  @Column({ length: 160 })
  browser: string;

  @CreateDateColumn({ name: 'fecha_hora' })
  fechaHora: Date;
}
