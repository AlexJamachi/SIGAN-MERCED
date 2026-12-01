import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { EstudianteEntity } from '../../estudiantes/entities/estudiante.entity';
import { MateriaEntity } from '../../institucion/entities/materia.entity';

@Entity('calificaciones_trimestrales')
@Unique(['estudianteId', 'materiaId', 'periodo'])
@Index(['estudianteId', 'materiaId', 'periodo'])
@Check(`"saber" BETWEEN 0 AND 35`)
@Check(`"hacer" BETWEEN 0 AND 35`)
@Check(`"ser_decidir" BETWEEN 0 AND 20`)
@Check(`"autoevaluacion" BETWEEN 0 AND 10`)
@Check(`"nota_final" BETWEEN 0 AND 100`)
export class CalificacionTrimestralEntity {
  @PrimaryColumn({ length: 80 })
  id: string;

  @Column({ name: 'estudiante_id', length: 40 })
  estudianteId: string;

  @Column({ name: 'curso_id', length: 10 })
  cursoId: string;

  @Column({ name: 'materia_id', length: 30 })
  materiaId: string;

  @Column({ length: 5 })
  periodo: 'T1' | 'T2' | 'T3';

  @Column({ type: 'int', default: 0 })
  saber: number;

  @Column({ type: 'int', default: 0 })
  hacer: number;

  @Column({ name: 'ser_decidir', type: 'int', default: 0 })
  serDecidir: number;

  @Column({ name: 'autoevaluacion', type: 'int', default: 0 })
  auto: number;

  @Column({ name: 'nota_final', type: 'int', default: 0 })
  notaFinal: number;

  @Column({ length: 20, default: 'Reprobado' })
  estado: string;

  @Column({ name: 'apreciacion_cualitativa', type: 'text', nullable: true })
  apreciacionCualitativa: string | null;

  @ManyToOne(() => EstudianteEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'estudiante_id' })
  estudiante: EstudianteEntity;

  @ManyToOne(() => MateriaEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'materia_id' })
  materia: MateriaEntity;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
