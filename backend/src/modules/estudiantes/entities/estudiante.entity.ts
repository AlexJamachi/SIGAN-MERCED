import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CursoParaleloEntity } from './curso-paralelo.entity';

@Entity('estudiantes')
export class EstudianteEntity {
  @PrimaryColumn({ length: 40 })
  id: string;

  @Column({ length: 30, unique: true })
  rude: string;

  @Column({ length: 25, nullable: true })
  ci: string | null;

  @Column({ length: 80 })
  apellidos: string;

  @Column({ length: 80 })
  nombres: string;

  @Column({ name: 'curso_id', length: 10 })
  cursoId: string;

  @ManyToOne(() => CursoParaleloEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'curso_id' })
  curso: CursoParaleloEntity;

  @Column({ name: 'fecha_nacimiento', length: 15 })
  fechaNacimiento: string;

  @Column({ length: 2, default: 'F' })
  genero: string;

  @Column({ name: 'tutor_nombre', length: 120, nullable: true })
  tutorNombre: string | null;

  @Column({ name: 'tutor_parentesco', length: 40, nullable: true })
  tutorParentesco: string | null;

  @Column({ name: 'tutor_telefono', length: 20, nullable: true })
  tutorTelefono: string | null;

  @Column({ length: 60, default: 'Efectivo' })
  estado: string;

  @Column({ name: 'perfil_base', type: 'int', default: 75 })
  perfilBase: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;
}
