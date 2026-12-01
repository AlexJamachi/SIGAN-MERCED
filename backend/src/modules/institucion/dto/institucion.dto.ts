import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class UpdateInstitucionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(4)
  directorActual?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2024)
  @Max(2035)
  gestionActiva?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  direccion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resolucionMinisterial?: string;
}

export class CreateMateriaDto {
  @ApiProperty({ example: 'MAT-15' })
  @IsString()
  codigo: string;

  @ApiProperty({ example: 'Taller de Investigación Científica' })
  @IsString()
  @MinLength(3)
  nombre: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nombreCorto?: string;

  @ApiProperty({ example: 'Ciencia, Tecnología y Producción' })
  @IsString()
  campo: string;

  @ApiProperty({ example: 2, minimum: 1, maximum: 10 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  horasSemanales: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  color?: string;
}

export class UpdateMateriaDto {
  @IsOptional()
  @IsString()
  codigo?: string;

  @IsOptional()
  @IsString()
  nombre?: string;

  @IsOptional()
  @IsString()
  nombreCorto?: string;

  @IsOptional()
  @IsString()
  campo?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  horasSemanales?: number;
}

export class QueryMateriasDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  soloEliminadas?: string;
}
