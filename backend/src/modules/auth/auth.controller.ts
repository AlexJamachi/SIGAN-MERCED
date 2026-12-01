import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './auth.service';
import {
  ForgotPasswordDto,
  LoginEstudianteDto,
  LoginPersonalDto,
  RegisterUserDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, JwtUserPayload } from '../../common/decorators/current-user.decorator';
import { RolUsuario } from '../../common/enums/rol.enum';
import { PaginationDto } from '../../common/dto/pagination.dto';

function extractClientMeta(req: Request) {
  const ip =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.ip ||
    '127.0.0.1';
  const browser = (req.headers['user-agent'] as string) || 'Navegador Desconocido';
  return { ip, browser: browser.slice(0, 150) };
}

@ApiTags('Autenticación, Registro y Seguridad')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('captcha')
  @ApiOperation({ summary: 'Generar reto CAPTCHA para login' })
  getCaptcha() {
    return this.authService.generateCaptcha();
  }

  @Post('register')
  @ApiOperation({ summary: 'Registrar nuevo usuario validando fortaleza y encriptando con Bcrypt' })
  register(@Body() dto: RegisterUserDto, @Req() req: Request) {
    const meta = extractClientMeta(req);
    return this.authService.register(dto, meta.ip);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login institucional con CAPTCHA y bloqueo tras 3 intentos fallidos' })
  login(@Body() dto: LoginPersonalDto, @Req() req: Request) {
    return this.authService.loginPersonal(dto, extractClientMeta(req));
  }

  @Post('login-estudiante')
  @ApiOperation({ summary: 'Login estudiantil (RUDE + fecha de nacimiento + CAPTCHA)' })
  loginEstudiante(@Body() dto: LoginEstudianteDto, @Req() req: Request) {
    return this.authService.loginEstudiante(dto, extractClientMeta(req));
  }

  @Post('logout')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cerrar sesión y registrar evento SALIDA en logs_acceso' })
  logout(@CurrentUser() user: JwtUserPayload, @Req() req: Request) {
    return this.authService.logout(user, extractClientMeta(req));
  }

  @Post('forgot-password')
  @ApiOperation({ summary: 'Solicitar código OTP temporal para recuperar contraseña olvidada' })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Restablecer contraseña validando OTP y re-encriptando con Bcrypt' })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Get('usuarios')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Listar usuarios registrados (paginado, incluyendo bajas lógicas)' })
  listarUsuarios(@Query() query: PaginationDto) {
    return this.authService.listarUsuarios(query);
  }

  @Delete('usuarios/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Eliminación lógica (Soft Delete) de usuario' })
  softDeleteUsuario(@Param('id') id: string) {
    return this.authService.softDeleteUsuario(id);
  }

  @Patch('usuarios/:id/restaurar')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.DIRECTOR)
  @ApiOperation({ summary: 'Restaurar usuario eliminado lógicamente' })
  restoreUsuario(@Param('id') id: string) {
    return this.authService.restoreUsuario(id);
  }
}
