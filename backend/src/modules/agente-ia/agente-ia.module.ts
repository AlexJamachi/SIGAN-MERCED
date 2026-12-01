import { Module } from '@nestjs/common';
import { ReportesModule } from '../reportes/reportes.module';
import { InstitucionModule } from '../institucion/institucion.module';
import { AgenteIaController } from './agente-ia.controller';
import { AgenteIaService } from './agente-ia.service';

@Module({
  imports: [ReportesModule, InstitucionModule],
  controllers: [AgenteIaController],
  providers: [AgenteIaService],
  exports: [AgenteIaService],
})
export class AgenteIaModule {}
