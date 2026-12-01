import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocenteEntity } from './entities/docente.entity';
import { AsesoriaCursoEntity } from './entities/asesoria-curso.entity';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { DocentesService } from './docentes.service';
import { DocentesController } from './docentes.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DocenteEntity, AsesoriaCursoEntity]), AuditoriaModule],
  providers: [DocentesService],
  controllers: [DocentesController],
  exports: [DocentesService],
})
export class DocentesModule {}
