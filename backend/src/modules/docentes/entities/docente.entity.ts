import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('docentes')
export class DocenteEntity {
  @PrimaryColumn({ length: 30 })
  id: string;

  @Column({ length: 25, unique: true })
  ci: string;

  @Column({ length: 25, nullable: true })
  rda: string | null;

  @Column({ length: 80 })
  nombres: string;

  @Column({ length: 80 })
  apellidos: string;

  @Column({ length: 120 })
  especialidad: string;

  @Column({ length: 120, unique: true })
  email: string;

  @Column({ length: 25, nullable: true })
  telefono: string | null;

  @Column({ name: 'materias_asignadas', type: 'jsonb', default: () => "'[]'" })
  materiasAsignadas: string[];

  @Column({ name: 'cursos_asignados', type: 'jsonb', default: () => "'[]'" })
  cursosAsignados: string[];

  @Column({ name: 'carga_horaria', type: 'int', default: 88 })
  cargaHoraria: number;

  @Column({ length: 40, default: 'Activo' })
  estado: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;
}
