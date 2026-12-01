import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstitucionEntity } from './entities/institucion.entity';
import { MateriaEntity } from './entities/materia.entity';
import { CierreTrimestreEntity } from '../notas/entities/cierre-trimestre.entity';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { InstitucionService } from './institucion.service';
import { InstitucionController } from './institucion.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([InstitucionEntity, MateriaEntity, CierreTrimestreEntity]),
    AuditoriaModule,
  ],
  providers: [InstitucionService],
  controllers: [InstitucionController],
  exports: [InstitucionService],
})
export class InstitucionModule {}
