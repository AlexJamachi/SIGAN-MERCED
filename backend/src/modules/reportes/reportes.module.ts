import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstitucionEntity } from '../institucion/entities/institucion.entity';
import { MateriaEntity } from '../institucion/entities/materia.entity';
import { EstudianteEntity } from '../estudiantes/entities/estudiante.entity';
import { CursoParaleloEntity } from '../estudiantes/entities/curso-paralelo.entity';
import { DocenteEntity } from '../docentes/entities/docente.entity';
import { AsesoriaCursoEntity } from '../docentes/entities/asesoria-curso.entity';
import { CalificacionTrimestralEntity } from '../notas/entities/calificacion-trimestral.entity';
import { CierreTrimestreEntity } from '../notas/entities/cierre-trimestre.entity';
import { ReportesService } from './reportes.service';
import { ReportesController } from './reportes.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InstitucionEntity,
      MateriaEntity,
      EstudianteEntity,
      CursoParaleloEntity,
      DocenteEntity,
      AsesoriaCursoEntity,
      CalificacionTrimestralEntity,
      CierreTrimestreEntity,
    ]),
  ],
  providers: [ReportesService],
  controllers: [ReportesController],
  exports: [ReportesService],
})
export class ReportesModule {}
