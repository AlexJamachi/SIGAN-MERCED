import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEmail, IsInt, IsOptional, IsString, Matches, Max, Min, MinLength } from 'class-validator';

export class CreateDocenteDto {
  @ApiProperty({ example: '6048123-LP' })
  @IsString()
  @Matches(/^\d{5,9}(-[A-Za-z0-9]{1,3})?$/)
  ci: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rda?: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  nombres: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  apellidos: string;

  @ApiProperty()
  @IsString()
  especialidad: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiPropertyOptional({ default: 88 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(16)
  @Max(160)
  cargaHoraria?: number = 88;

  @IsOptional()
  @IsArray()
  materiasAsignadas?: string[];

  @IsOptional()
  @IsArray()
  cursosAsignados?: string[];
}

export class UpdateAsesoriasDto {
  @ApiProperty({ example: ['DOC-002', 'DOC-003'], description: '1 o máximo 2 IDs de docentes asesores' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2)
  @IsString({ each: true })
  docentesIds: string[];
}
