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
import { EstudiantesService } from './estudiantes.service';
import {
  CreateEstudianteDto,
  ImportEstudiantesDto,
  QueryEstudiantesDto,
  UpdateEstudianteDto,
} from './dto/estudiantes.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';

@ApiTags('Estudiantes RUDE y Paralelos (1A–6C)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class EstudiantesController {
  constructor(private readonly estService: EstudiantesService) {}

  @Get('estudiantes')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA, RolUsuario.ASESOR, RolUsuario.DOCENTE)
  @ApiOperation({ summary: 'Listar padrón RUDE paginado (activos o bajas lógicas)' })
  listarEstudiantes(@Query() query: QueryEstudiantesDto) {
    return this.estService.listarEstudiantes(query);
  }

  @Post('estudiantes')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA)
  @ApiOperation({ summary: 'Registrar nuevo estudiante RUDE' })
  createEstudiante(@Body() dto: CreateEstudianteDto, @CurrentUser() user: JwtUserPayload) {
    return this.estService.createEstudiante(dto, user);
  }

  @Post('estudiantes/importar')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA)
  @ApiOperation({ summary: 'Importación masiva de estudiantes desde CSV' })
  importar(@Body() dto: ImportEstudiantesDto, @CurrentUser() user: JwtUserPayload) {
    return this.estService.importarMasivo(dto.estudiantes, user);
  }

  @Put('estudiantes/:id')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA)
  @ApiOperation({ summary: 'Editar ficha RUDE de estudiante' })
  updateEstudiante(@Param('id') id: string, @Body() dto: UpdateEstudianteDto, @CurrentUser() user: JwtUserPayload) {
    return this.estService.updateEstudiante(id, dto, user);
  }

  @Delete('estudiantes/:id')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA)
  @ApiOperation({ summary: 'Eliminación lógica (Soft Delete) de estudiante' })
  softDelete(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.estService.softDeleteEstudiante(id, user);
  }

  @Patch('estudiantes/:id/restaurar')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA)
  @ApiOperation({ summary: 'Restaurar estudiante dado de baja lógica' })
  restore(@Param('id') id: string, @CurrentUser() user: JwtUserPayload) {
    return this.estService.restoreEstudiante(id, user);
  }

  @Get('cursos')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA, RolUsuario.DOCENTE, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Listar los 18 cursos/paralelos de Secundaria (1A–6C)' })
  listarCursos() {
    return this.estService.listarCursos();
  }

  @Get('cursos/:id/alumnos')
  @Roles(RolUsuario.DIRECTOR, RolUsuario.SECRETARIA, RolUsuario.DOCENTE, RolUsuario.ASESOR)
  @ApiOperation({ summary: 'Listar alumnos activos de un paralelo específico' })
  listarAlumnos(@Param('id') id: string) {
    return this.estService.listarAlumnosDeCurso(id);
  }
}
