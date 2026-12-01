import { Body, Controller, Get, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotasService } from './notas.service';
import { GuardarApreciacionDto, GuardarCeldaDto, GuardarMatrizDto } from './dto/notas.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';

@ApiTags('Cuaderno Pedagógico y Calificaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notas')
export class NotasController {
  constructor(private readonly notasService: NotasService) {}

  @Get('matriz')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.DOCENTE, RolUsuario.ASESOR, RolUsuario.SECRETARIA)
  @ApiOperation({ summary: 'Obtener planilla de notas por paralelo, materia y trimestre' })
  obtenerMatriz(
    @Query('cursoId') cursoId: string,
    @Query('materiaId') materiaId: string,
    @Query('periodo') periodo: 'T1' | 'T2' | 'T3' = 'T2',
  ) {
    return this.notasService.obtenerMatriz(cursoId, materiaId, periodo);
  }

  @Post('matriz')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.DOCENTE, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Guardar planilla matricial completa (validada 35/35/20/10)' })
  guardarMatriz(@Body() dto: GuardarMatrizDto, @CurrentUser() user: JwtUserPayload) {
    return this.notasService.guardarMatriz(dto, user);
  }

  @Put('celda')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.DOCENTE, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Actualizar calificación individual en vivo' })
  guardarCelda(@Body() dto: GuardarCeldaDto, @CurrentUser() user: JwtUserPayload) {
    return this.notasService.guardarCelda(dto, user);
  }

  @Put('apreciacion')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Guardar apreciación cualitativa del asesor para la libreta' })
  guardarApreciacion(@Body() dto: GuardarApreciacionDto, @CurrentUser() user: JwtUserPayload) {
    return this.notasService.guardarApreciacion(dto, user);
  }
}
