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
import { DocentesService } from './docentes.service';
import { CreateDocenteDto, UpdateAsesoriasDto } from './dto/docentes.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';
import { PaginationDto } from '../../common/dto/pagination.dto';

@ApiTags('Docentes y Asesorías de Curso')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class DocentesController {
  constructor(private readonly docService: DocentesService) {}

  @Get('docentes')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Listar docentes paginados (activos o bajas lógicas)' })
  listar(@Query() query: PaginationDto & { soloEliminados?: string }) {
    return this.docService.listarDocentes(query);
  }

  @Post('docentes')
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Registrar docente de Secundaria' })
  create(@Body() dto: CreateDocenteDto, @CurrentUser() user: JwtUserPayload) {
    return this.docService.createDocente(dto, user);
  }

  @Put('docentes/:id')
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Actualizar docente y carga horaria' })
  update(@Param('id') id: string, @Body() dto: Partial<CreateDocenteDto>, @CurrentUser() user: JwtUserPayload) {
    return this.docService.updateDocente(id, dto, user);
  }

  @Delete('docentes/:id')
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Eliminación lógica (Soft Delete) de docente' })
  softDelete(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.docService.softDeleteDocente(id, user);
  }

  @Patch('docentes/:id/restaurar')
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Restaurar docente dado de baja lógica' })
  restore(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.docService.restoreDocente(id, user);
  }

  @Get('asesorias')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Listar asesorías asignadas por paralelo (1–2 tutores)' })
  listarAsesorias() {
    return this.docService.listarAsesorias();
  }

  @Put('docentes/asesorias/:cursoId')
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Designar 1 o hasta 2 docentes asesores para un paralelo' })
  asignarAsesores(
    @Param('cursoId') cursoId: string,
    @Body() dto: UpdateAsesoriasDto,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.docService.asignarAsesoresCurso(cursoId, dto.docentesIds, user);
  }
}
