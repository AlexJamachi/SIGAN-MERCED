import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';

export class CalificacionItemDto {
  @ApiProperty()
  @IsString()
  estudianteId: string;

  @ApiProperty({ minimum: 0, maximum: 35 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(35)
  saber: number;

  @ApiProperty({ minimum: 0, maximum: 35 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(35)
  hacer: number;

  @ApiProperty({ minimum: 0, maximum: 20 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(20)
  serDecidir: number;

  @ApiProperty({ minimum: 0, maximum: 10 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10)
  auto: number;
}

export class GuardarMatrizDto {
  @ApiProperty({ example: '4A' })
  @IsString()
  cursoId: string;

  @ApiProperty({ example: 'MAT-07' })
  @IsString()
  materiaId: string;

  @ApiProperty({ enum: ['T1', 'T2', 'T3'] })
  @IsIn(['T1', 'T2', 'T3'])
  periodo: 'T1' | 'T2' | 'T3';

  @ApiProperty({ type: [CalificacionItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CalificacionItemDto)
  filas: CalificacionItemDto[];
}

export class GuardarCeldaDto extends CalificacionItemDto {
  @ApiProperty({ example: '4A' })
  @IsString()
  cursoId: string;

  @ApiProperty({ example: 'MAT-07' })
  @IsString()
  materiaId: string;

  @ApiProperty({ enum: ['T1', 'T2', 'T3'] })
  @IsIn(['T1', 'T2', 'T3'])
  periodo: 'T1' | 'T2' | 'T3';
}

export class GuardarApreciacionDto {
  @ApiProperty()
  @IsString()
  estudianteId: string;

  @ApiProperty({ enum: ['T1', 'T2', 'T3'], required: false })
  @IsOptional()
  @IsIn(['T1', 'T2', 'T3'])
  periodo?: 'T1' | 'T2' | 'T3' = 'T2';

  @ApiProperty()
  @IsString()
  apreciacion: string;
}
