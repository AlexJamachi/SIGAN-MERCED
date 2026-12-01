import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './database/database.module';
import { SeedService } from './database/seed.service';
import { AuthModule } from './modules/auth/auth.module';
import { AuditoriaModule } from './modules/auditoria/auditoria.module';
import { InstitucionModule } from './modules/institucion/institucion.module';
import { EstudiantesModule } from './modules/estudiantes/estudiantes.module';
import { DocentesModule } from './modules/docentes/docentes.module';
import { NotasModule } from './modules/notas/notas.module';
import { ReportesModule } from './modules/reportes/reportes.module';
import { AgenteIaModule } from './modules/agente-ia/agente-ia.module';
import { InstitucionEntity } from './modules/institucion/entities/institucion.entity';
import { MateriaEntity } from './modules/institucion/entities/materia.entity';
import { CierreTrimestreEntity } from './modules/notas/entities/cierre-trimestre.entity';
import { CursoParaleloEntity } from './modules/estudiantes/entities/curso-paralelo.entity';
import { EstudianteEntity } from './modules/estudiantes/entities/estudiante.entity';
import { DocenteEntity } from './modules/docentes/entities/docente.entity';
import { AsesoriaCursoEntity } from './modules/docentes/entities/asesoria-curso.entity';
import { CalificacionTrimestralEntity } from './modules/notas/entities/calificacion-trimestral.entity';
import { UsuarioEntity } from './modules/auth/entities/usuario.entity';
import { LogAccesoEntity } from './modules/auditoria/entities/log-acceso.entity';
import { BitacoraAuditoriaEntity } from './modules/auditoria/entities/bitacora-auditoria.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    TypeOrmModule.forFeature([
      InstitucionEntity,
      MateriaEntity,
      CierreTrimestreEntity,
      CursoParaleloEntity,
      EstudianteEntity,
      DocenteEntity,
      AsesoriaCursoEntity,
      CalificacionTrimestralEntity,
      UsuarioEntity,
      LogAccesoEntity,
      BitacoraAuditoriaEntity,
    ]),
    AuditoriaModule,
    AuthModule,
    InstitucionModule,
    EstudiantesModule,
    DocentesModule,
    NotasModule,
    ReportesModule,
    AgenteIaModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
