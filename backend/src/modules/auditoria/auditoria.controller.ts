import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuditoriaService } from './auditoria.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';

@ApiTags('Auditoría y Log de Accesos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.DIRECTOR)
@Controller('auditoria')
export class AuditoriaController {
  constructor(private readonly auditoriaService: AuditoriaService) {}

  @Get('accesos')
  @ApiOperation({ summary: 'Listar log paginado de ingresos, salidas, browser e IP' })
  listarAccesos(@Query() query: PaginationDto) {
    return this.auditoriaService.listarAccesos(query);
  }

  @Get('logs')
  @ApiOperation({ summary: 'Listar bitácora paginada de auditoría de calificaciones y cambios' })
  listarAuditoria(@Query() query: PaginationDto) {
    return this.auditoriaService.listarAuditoria(query);
  }
}
