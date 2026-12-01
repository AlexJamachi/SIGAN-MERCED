import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalificacionTrimestralEntity } from './entities/calificacion-trimestral.entity';
import { CierreTrimestreEntity } from './entities/cierre-trimestre.entity';
import { EstudianteEntity } from '../estudiantes/entities/estudiante.entity';
import { DocenteEntity } from '../docentes/entities/docente.entity';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { NotasService } from './notas.service';
import { NotasController } from './notas.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CalificacionTrimestralEntity,
      CierreTrimestreEntity,
      EstudianteEntity,
      DocenteEntity,
    ]),
    AuditoriaModule,
  ],
  providers: [NotasService],
  controllers: [NotasController],
  exports: [NotasService],
})
export class NotasModule {}
