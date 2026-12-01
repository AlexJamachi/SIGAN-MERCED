import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { InstitucionService } from './institucion.service';
import { CreateMateriaDto, QueryMateriasDto, UpdateInstitucionDto, UpdateMateriaDto } from './dto/institucion.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';

@ApiTags('Institución, Malla Curricular y Cierres')
@Controller()
export class InstitucionController {
  constructor(private readonly instService: InstitucionService) {}

  @Get('institucion')
  @ApiOperation({ summary: 'Obtener datos oficiales y ubicación GPS de la U.E. La Merced B' })
  getInstitucion() {
    return this.instService.getInstitucion();
  }

  @Put('institucion')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Actualizar datos dinámicos de Dirección y gestión (solo DIRECTOR)' })
  updateInstitucion(@Body() dto: UpdateInstitucionDto, @CurrentUser() user: JwtUserPayload) {
    return this.instService.updateInstitucion(dto, user);
  }

  @Get('materias')
  @ApiOperation({ summary: 'Listar asignaturas humanísticas (paginado)' })
  listarMaterias(@Query() query: QueryMateriasDto) {
    return this.instService.listarMaterias(query);
  }

  @Post('materias')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Agregar nueva asignatura a la malla curricular' })
  createMateria(@Body() dto: CreateMateriaDto, @CurrentUser() user: JwtUserPayload) {
    return this.instService.createMateria(dto, user);
  }

  @Put('materias/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Editar asignatura existente' })
  updateMateria(@Param('id') id: string, @Body() dto: UpdateMateriaDto, @CurrentUser() user: JwtUserPayload) {
    return this.instService.updateMateria(id, dto, user);
  }

  @Delete('materias/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Eliminación lógica (Soft Delete) de asignatura' })
  softDeleteMateria(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.instService.softDeleteMateria(id, user);
  }

  @Patch('materias/:id/restaurar')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Restaurar asignatura dada de baja lógica' })
  restoreMateria(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.instService.restoreMateria(id, user);
  }

  @Get('cierres')
  @ApiOperation({ summary: 'Consultar estado de cierre/publicación de trimestres T1, T2 y T3' })
  getCierres() {
    return this.instService.getCierres();
  }

  @Post('cierres/:periodo')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Cerrar o reabrir trimestre (bloquea edición docente y publica portal)' })
  toggleCierre(
    @Param('periodo') periodo: 'T1' | 'T2' | 'T3',
    @Body() body: { cerrar: boolean },
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.instService.toggleCierre(periodo, body?.cerrar ?? true, user);
  }
}
