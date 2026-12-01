import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { RolUsuario } from '../../../common/enums/rol.enum';

export class RegisterUserDto {
  @ApiProperty({ example: 'Prof. Luis Fernando Quispe' })
  @IsString()
  @MinLength(4)
  nombre: string;

  @ApiProperty({ example: 'l.quispe@lamercedb.edu.bo' })
  @IsEmail()
  correo: string;

  @ApiProperty({ example: '6841920-LP' })
  @IsString()
  @Matches(/^\d{5,9}(-[A-Za-z0-9]{1,3})?$/, { message: 'Formato de CI inválido (ej. 6841920-LP)' })
  ci: string;

  @ApiProperty({ enum: RolUsuario, default: RolUsuario.DOCENTE })
  @IsEnum(RolUsuario)
  rol: RolUsuario;

  @ApiProperty({ example: 'Merced#2026' })
  @IsString()
  @MinLength(8)
  password: string;
}

export class LoginPersonalDto {
  @ApiProperty({ example: 'direccion@lamercedb.edu.bo' })
  @IsString()
  @IsNotEmpty()
  identificador: string;

  @ApiProperty({ example: 'Merced#2026' })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({ description: 'ID del reto CAPTCHA emitido por GET /auth/captcha' })
  @IsString()
  @IsNotEmpty()
  captchaId: string;

  @ApiProperty({ description: 'Texto resuelto del CAPTCHA' })
  @IsString()
  @IsNotEmpty()
  captchaCode: string;
}

export class LoginEstudianteDto {
  @ApiProperty({ example: '807301662026042' })
  @IsString()
  @IsNotEmpty()
  rude: string;

  @ApiProperty({ example: '2010-08-22' })
  @IsString()
  @IsNotEmpty()
  fechaNacimiento: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  captchaId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  captchaCode: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'p.vargas@lamercedb.edu.bo' })
  @IsString()
  @IsNotEmpty()
  identificador: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'p.vargas@lamercedb.edu.bo' })
  @IsString()
  @IsNotEmpty()
  identificador: string;

  @ApiProperty({ example: '482910' })
  @IsString()
  @IsNotEmpty()
  otpCode: string;

  @ApiProperty({ example: 'NuevaClave#2026' })
  @IsString()
  @MinLength(8)
  nuevaPassword: string;

  @IsOptional()
  @IsString()
  confirmarPassword?: string;
}
