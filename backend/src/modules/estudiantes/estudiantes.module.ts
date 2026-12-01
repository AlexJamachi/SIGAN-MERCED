import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EstudianteEntity } from './entities/estudiante.entity';
import { CursoParaleloEntity } from './entities/curso-paralelo.entity';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { EstudiantesService } from './estudiantes.service';
import { EstudiantesController } from './estudiantes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([EstudianteEntity, CursoParaleloEntity]), AuditoriaModule],
  providers: [EstudiantesService],
  controllers: [EstudiantesController],
  exports: [EstudiantesService],
})
export class EstudiantesModule {}
