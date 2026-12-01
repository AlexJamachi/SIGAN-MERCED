import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ReportesService } from './reportes.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';

@ApiTags('Reportes, Cuadro de Honor y Portal Estudiantil')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class ReportesController {
  constructor(private readonly reportesService: ReportesService) {}

  @Get('reportes/metricas')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Obtener métricas globales, Cuadro de Honor y alertas tempranas 40-50' })
  metricas(
    @Query('periodo') periodo: 'T1' | 'T2' | 'T3' = 'T2',
    @Query('cursoId') cursoId = 'Todos',
  ) {
    return this.reportesService.obtenerMetricas(periodo, cursoId);
  }

  @Get('reportes/sabana/:cursoId')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Sábana transversal de 14 asignaturas para Asesor de Curso' })
  sabana(
    @Param('cursoId') cursoId: string,
    @Query('periodo') periodo: 'T1' | 'T2' | 'T3' = 'T2',
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.reportesService.obtenerSabanaAsesor(cursoId, periodo, user);
  }

  @Get('boletines/:estudianteId')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Obtener libreta escolar completa por ID de estudiante' })
  boletin(@Param('estudianteId') estudianteId: string) {
    return this.reportesService.obtenerBoletin(estudianteId, { soloPublicados: false });
  }

  @Get('estudiante/mi-boletin')
  @Roles(RolUsuario.ESTUDIANTE)
  @ApiOperation({
    summary: 'Portal Estudiantil Anti-IDOR: devuelve únicamente notas cerradas/publicadas del estudiante del JWT',
  })
  miBoletin(@CurrentUser() user: JwtUserPayload) {
    return this.reportesService.obtenerMiBoletinAntiIdor(user);
  }
}
