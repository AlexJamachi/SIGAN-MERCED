import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('materias')
export class MateriaEntity {
  @PrimaryColumn({ length: 30 })
  id: string;

  @Column({ type: 'int', default: 1 })
  orden: number;

  @Column({ length: 20, unique: true })
  codigo: string;

  @Column({ length: 150 })
  nombre: string;

  @Column({ name: 'nombre_corto', length: 60 })
  nombreCorto: string;

  @Column({ length: 80 })
  campo: string;

  @Column({ name: 'horas_semanales', type: 'int', default: 4 })
  horasSemanales: number;

  @Column({ length: 20, default: '#C92A6B' })
  color: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;
}
