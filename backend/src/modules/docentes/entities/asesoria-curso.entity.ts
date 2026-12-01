import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { CursoParaleloEntity } from '../../estudiantes/entities/curso-paralelo.entity';
import { DocenteEntity } from './docente.entity';

@Entity('asesorias_curso')
@Unique(['cursoId', 'docenteId'])
export class AsesoriaCursoEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'curso_id', length: 10 })
  cursoId: string;

  @Column({ name: 'docente_id', length: 30 })
  docenteId: string;

  @Column({ type: 'int', default: 1 })
  orden: number; // 1 = Titular, 2 = Co-Asesor

  @ManyToOne(() => CursoParaleloEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'curso_id' })
  curso: CursoParaleloEntity;

  @ManyToOne(() => DocenteEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'docente_id' })
  docente: DocenteEntity;
}
