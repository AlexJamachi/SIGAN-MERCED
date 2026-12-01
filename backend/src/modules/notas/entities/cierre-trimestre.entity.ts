import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity('cierres_trimestre')
export class CierreTrimestreEntity {
  @PrimaryColumn({ length: 5 })
  periodo: 'T1' | 'T2' | 'T3';

  @Column({ length: 40 })
  nombre: string;

  @Column({ type: 'boolean', default: false })
  cerrado: boolean;

  @Column({ type: 'boolean', default: false })
  publicado: boolean;

  @Column({ name: 'fecha_cierre', type: 'varchar', length: 30, nullable: true })
  fechaCierre: string | null;

  @Column({ name: 'cerrado_por', type: 'varchar', length: 120, nullable: true })
  cerradoPor: string | null;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
