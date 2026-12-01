import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { AgenteIaService } from './agente-ia.service';

class ConsultaAgenteDto {
  @ApiProperty({ example: '¿Qué alumnos están en riesgo en el paralelo 4A y qué dimensiones debo reforzar?' })
  @IsString()
  @IsNotEmpty()
  pregunta: string;

  @ApiProperty({ enum: ['T1', 'T2', 'T3'], required: false })
  @IsOptional()
  @IsIn(['T1', 'T2', 'T3'])
  periodo?: 'T1' | 'T2' | 'T3' = 'T2';
}

@ApiTags('Agente Inteligente MERCED-IA')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('agente-ia')
export class AgenteIaController {
  constructor(private readonly agenteIaService: AgenteIaService) {}

  @Post('consultar')
  @ApiOperation({
    summary: 'Consultar al agente pedagógico MERCED-IA (Gemini API con contexto PostgreSQL, Anti-IDOR y fallback local)',
  })
  consultar(@Body() dto: ConsultaAgenteDto, @CurrentUser() user: JwtUserPayload) {
    return this.agenteIaService.consultar(dto.pregunta, dto.periodo || 'T2', user);
  }
}
