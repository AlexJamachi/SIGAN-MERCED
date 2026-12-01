import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('cursos_paralelo')
export class CursoParaleloEntity {
  @PrimaryColumn({ length: 10 })
  id: string; // '1A'..'6C'

  @Column({ type: 'int' })
  grado: number; // 1..6

  @Column({ length: 5 })
  paralelo: string; // 'A' | 'B' | 'C'

  @Column({ length: 80 })
  nombre: string;

  @Column({ length: 60 })
  aula: string;
}
