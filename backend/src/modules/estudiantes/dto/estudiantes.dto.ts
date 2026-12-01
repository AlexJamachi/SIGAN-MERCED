import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsOptional, IsString, Matches, MinLength, ValidateNested } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class CreateEstudianteDto {
  @ApiProperty({ example: '807301662026801' })
  @IsString()
  @Matches(/^80730166[A-Za-z0-9]{4,12}$/, { message: 'El RUDE debe iniciar con 80730166' })
  rude: string;

  @ApiPropertyOptional({ example: '13991001-LP' })
  @IsOptional()
  @IsString()
  @Matches(/^$|^\d{5,9}(-[A-Za-z0-9]{1,3})?$/, { message: 'CI inválido' })
  ci?: string;

  @ApiProperty({ example: 'Mendoza Rojas' })
  @IsString()
  @MinLength(3)
  apellidos: string;

  @ApiProperty({ example: 'Lucía Alejandra' })
  @IsString()
  @MinLength(3)
  nombres: string;

  @ApiProperty({ example: '4A' })
  @IsString()
  @Matches(/^[1-6][ABC]$/, { message: 'Curso inválido (debe ser 1A..6C)' })
  cursoId: string;

  @ApiProperty({ example: '2010-06-12' })
  @IsString()
  fechaNacimiento: string;

  @ApiPropertyOptional({ enum: ['M', 'F'], default: 'F' })
  @IsOptional()
  @IsIn(['M', 'F'])
  genero?: string = 'F';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tutorNombre?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tutorParentesco?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tutorTelefono?: string;
}

export class UpdateEstudianteDto {
  @IsOptional()
  @IsString()
  rude?: string;

  @IsOptional()
  @IsString()
  ci?: string;

  @IsOptional()
  @IsString()
  apellidos?: string;

  @IsOptional()
  @IsString()
  nombres?: string;

  @IsOptional()
  @IsString()
  cursoId?: string;

  @IsOptional()
  @IsString()
  fechaNacimiento?: string;

  @IsOptional()
  @IsIn(['M', 'F'])
  genero?: string;

  @IsOptional()
  @IsString()
  tutorNombre?: string;

  @IsOptional()
  @IsString()
  tutorTelefono?: string;
}

export class QueryEstudiantesDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cursoId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  grado?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  soloEliminados?: string;
}

export class ImportEstudiantesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEstudianteDto)
  estudiantes: CreateEstudianteDto[];
}
