import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { UsuarioEntity } from './entities/usuario.entity';
import { EstudianteEntity } from '../estudiantes/entities/estudiante.entity';
import { AuditoriaService } from '../auditoria/auditoria.service';
import {
  ForgotPasswordDto,
  LoginEstudianteDto,
  LoginPersonalDto,
  RegisterUserDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { RolUsuario } from '../../common/enums/rol.enum';
import { PaginationDto } from '../../common/dto/pagination.dto';

export interface PasswordStrengthResult {
  nivel: 'Débil' | 'Intermedio' | 'Fuerte';
  score: number;
  cumpleRegistro: boolean;
}

@Injectable()
export class AuthService {
  public static readonly MAX_FAILED_ATTEMPTS = 3;
  public static readonly LOCKOUT_SECONDS = 40;

  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly userRepo: Repository<UsuarioEntity>,
    @InjectRepository(EstudianteEntity)
    private readonly estRepo: Repository<EstudianteEntity>,
    private readonly jwtService: JwtService,
    private readonly auditoriaService: AuditoriaService,
  ) {}

  evaluatePasswordStrength(password: string): PasswordStrengthResult {
    const pwd = password || '';
    const hasLower = /[a-z]/.test(pwd);
    const hasUpper = /[A-Z]/.test(pwd);
    const hasDigit = /\d/.test(pwd);
    const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
    const variety = [hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length;

    if (pwd.length >= 10 && variety >= 4) {
      return { nivel: 'Fuerte', score: 3, cumpleRegistro: true };
    }
    if (pwd.length >= 8 && variety >= 2) {
      return { nivel: 'Intermedio', score: 2, cumpleRegistro: true };
    }
    return { nivel: 'Débil', score: 1, cumpleRegistro: false };
  }

  private getCaptchaSecret(): string {
    return process.env.JWT_SECRET || 'sigan_merced_captcha_secret';
  }

  private signCaptchaPayload(nonce: string, code: string, expiresAt: number): string {
    return crypto
      .createHmac('sha256', this.getCaptchaSecret())
      .update(`${nonce}:${code.toUpperCase()}:${expiresAt}`)
      .digest('hex');
  }

  generateCaptcha() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const nonce = crypto.randomBytes(8).toString('hex');
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const sig = this.signCaptchaPayload(nonce, code, expiresAt);
    const captchaId = `${nonce}.${expiresAt}.${sig}`;
    return { captchaId, code, expiresInSeconds: 300 };
  }

  verifyCaptcha(captchaId: string, captchaCode: string) {
    const parts = (captchaId || '').split('.');
    if (parts.length !== 3) {
      throw new BadRequestException('El CAPTCHA ha expirado. Solicita uno nuevo.');
    }
    const [nonce, expStr, sig] = parts;
    const expiresAt = Number(expStr);
    if (!nonce || !Number.isFinite(expiresAt) || Date.now() > expiresAt) {
      throw new BadRequestException('El CAPTCHA ha expirado. Solicita uno nuevo.');
    }
    const expectedSig = this.signCaptchaPayload(nonce, (captchaCode || '').trim(), expiresAt);
    const sigBuf = Buffer.from(sig, 'hex');
    const expectedBuf = Buffer.from(expectedSig, 'hex');
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      throw new BadRequestException('Código CAPTCHA incorrecto.');
    }
  }

  async register(dto: RegisterUserDto, actorIp = '127.0.0.1') {
    const cleanEmail = dto.correo.trim().toLowerCase();
    const cleanCi = dto.ci.trim().toUpperCase();
    const existing = await this.userRepo.findOne({
      where: [{ correo: cleanEmail }, { ci: cleanCi }],
      withDeleted: true,
    });
    if (existing) {
      throw new ConflictException('Ya existe una cuenta registrada con ese correo o CI.');
    }

    const strength = this.evaluatePasswordStrength(dto.password);
    if (!strength.cumpleRegistro) {
      throw new BadRequestException(
        'La contraseña es DÉBIL. Debe alcanzar nivel INTERMEDIO o FUERTE para registrarse.',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const nuevo = this.userRepo.create({
      id: `USR-${Date.now().toString().slice(-6)}`,
      nombre: dto.nombre.trim(),
      correo: cleanEmail,
      ci: cleanCi,
      rol: dto.rol,
      passwordHash,
      fortalezaClave: strength.nivel,
    });

    const saved = await this.userRepo.save(nuevo);
    await this.auditoriaService.registrarAuditoria({
      usuario: saved.nombre,
      rol: saved.rol,
      ip: actorIp,
      accion: 'REGISTRO_USUARIO_BCRYPT',
      entidad: `Usuario (${saved.correo})`,
      detalle: `Registro de cuenta con fortaleza ${saved.fortalezaClave} y hash Bcrypt.`,
      valorAnterior: null,
      valorNuevo: { correo: saved.correo, rol: saved.rol, fortaleza: saved.fortalezaClave },
    });

    return {
      id: saved.id,
      nombre: saved.nombre,
      correo: saved.correo,
      ci: saved.ci,
      rol: saved.rol,
      fortalezaClave: saved.fortalezaClave,
    };
  }

  async loginPersonal(dto: LoginPersonalDto, meta: { ip: string; browser: string }) {
    this.verifyCaptcha(dto.captchaId, dto.captchaCode);

    const clean = dto.identificador.trim().toLowerCase();
    const user = await this.userRepo.findOne({
      where: [{ correo: clean }, { ci: clean.toUpperCase() }],
    });

    if (!user) {
      await this.auditoriaService.registrarAcceso({
        usuario: `${clean} (No encontrado)`,
        rol: 'NO_AUTENTICADO',
        ip: meta.ip,
        evento: 'INTENTO_FALLIDO',
        browser: meta.browser,
      });
      throw new UnauthorizedException('Credenciales institucionales inválidas.');
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
      const remainingSeconds = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 1000);
      throw new HttpException(
        `Cuenta bloqueada temporalmente por 3 intentos fallidos. Reintenta en ${remainingSeconds}s.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const validPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!validPassword) {
      const nextAttempts = (user.failedAttempts || 0) + 1;
      if (nextAttempts >= AuthService.MAX_FAILED_ATTEMPTS) {
        user.failedAttempts = AuthService.MAX_FAILED_ATTEMPTS;
        user.lockedUntil = new Date(Date.now() + AuthService.LOCKOUT_SECONDS * 1000);
        await this.userRepo.save(user);

        await this.auditoriaService.registrarAcceso({
          usuario: `${user.nombre} (${user.correo})`,
          rol: 'BLOQUEADO',
          ip: meta.ip,
          evento: 'BLOQUEO_TEMPORAL',
          browser: meta.browser,
        });

        throw new HttpException(
          `¡3 intentos fallidos alcanzados! Cuenta bloqueada por ${AuthService.LOCKOUT_SECONDS} segundos.`,
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      user.failedAttempts = nextAttempts;
      user.lockedUntil = null;
      await this.userRepo.save(user);

      await this.auditoriaService.registrarAcceso({
        usuario: `${user.correo} (Intento ${nextAttempts}/${AuthService.MAX_FAILED_ATTEMPTS})`,
        rol: 'NO_AUTENTICADO',
        ip: meta.ip,
        evento: 'INTENTO_FALLIDO',
        browser: meta.browser,
      });

      throw new UnauthorizedException(
        `Contraseña incorrecta. Intento ${nextAttempts} de ${AuthService.MAX_FAILED_ATTEMPTS}.`,
      );
    }

    user.failedAttempts = 0;
    user.lockedUntil = null;
    await this.userRepo.save(user);

    const payload = {
      sub: user.id,
      rol: user.rol,
      nombre: user.nombre,
      correo: user.correo,
      docenteId: user.docenteId,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    await this.auditoriaService.registrarAcceso({
      usuario: `${user.nombre} (${user.correo})`,
      rol: user.rol,
      ip: meta.ip,
      evento: 'INGRESO',
      browser: meta.browser,
    });

    return {
      accessToken,
      usuario: {
        id: user.id,
        nombre: user.nombre,
        correo: user.correo,
        ci: user.ci,
        rol: user.rol,
        docenteId: user.docenteId,
      },
    };
  }

  async loginEstudiante(dto: LoginEstudianteDto, meta: { ip: string; browser: string }) {
    this.verifyCaptcha(dto.captchaId, dto.captchaCode);

    const est = await this.estRepo.findOne({
      where: { rude: dto.rude.trim(), fechaNacimiento: dto.fechaNacimiento.trim() },
    });

    if (!est) {
      await this.auditoriaService.registrarAcceso({
        usuario: `RUDE:${dto.rude}`,
        rol: 'ESTUDIANTE_FALLIDO',
        ip: meta.ip,
        evento: 'INTENTO_FALLIDO',
        browser: meta.browser,
      });
      throw new UnauthorizedException('Código RUDE o fecha de nacimiento incorrectos.');
    }

    const payload = {
      sub: est.id,
      rol: RolUsuario.ESTUDIANTE,
      nombre: `${est.apellidos} ${est.nombres}`,
      estudianteId: est.id,
      rude: est.rude,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    await this.auditoriaService.registrarAcceso({
      usuario: `${est.apellidos} ${est.nombres} (RUDE ${est.rude})`,
      rol: RolUsuario.ESTUDIANTE,
      ip: meta.ip,
      evento: 'INGRESO',
      browser: meta.browser,
    });

    return {
      accessToken,
      usuario: {
        id: est.id,
        rol: RolUsuario.ESTUDIANTE,
        nombre: `${est.apellidos} ${est.nombres}`,
        rude: est.rude,
        cursoId: est.cursoId,
      },
    };
  }

  async logout(user: { nombre: string; rol: string; correo?: string; rude?: string }, meta: { ip: string; browser: string }) {
    const idLabel = user?.correo || (user?.rude ? `RUDE ${user.rude}` : user?.rol || 'Usuario');
    await this.auditoriaService.registrarAcceso({
      usuario: `${user?.nombre || 'Usuario'} (${idLabel})`,
      rol: user?.rol || 'DESCONOCIDO',
      ip: meta.ip,
      evento: 'SALIDA',
      browser: meta.browser,
    });
    return { message: 'Sesión cerrada y evento SALIDA registrado en Log de Accesos.' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const clean = dto.identificador.trim().toLowerCase();
    const user = await this.userRepo.findOne({
      where: [{ correo: clean }, { ci: clean.toUpperCase() }],
    });
    if (!user) {
      throw new NotFoundException('No existe cuenta institucional con ese correo o CI.');
    }

    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    user.otpCode = otpCode;
    user.otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await this.userRepo.save(user);

    await this.auditoriaService.registrarAuditoria({
      usuario: user.nombre,
      rol: user.rol,
      accion: 'SOLICITUD_RECUPERACION_OTP',
      entidad: `Usuario (${user.correo})`,
      detalle: 'Emisión de código OTP temporal (15 minutos) para recuperación de contraseña.',
      valorAnterior: null,
      valorNuevo: { correo: user.correo, vigenciaMinutos: 15 },
    });

    return {
      message: `Código OTP emitido para ${user.correo} (vigencia 15 minutos).`,
      correoDestino: user.correo,
      otpPreviewDemo: process.env.NODE_ENV !== 'production' ? otpCode : undefined,
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const clean = dto.identificador.trim().toLowerCase();
    const user = await this.userRepo.findOne({
      where: [{ correo: clean }, { ci: clean.toUpperCase() }],
    });
    if (!user || !user.otpCode || !user.otpExpiresAt) {
      throw new BadRequestException('No existe una solicitud de recuperación activa para esta cuenta.');
    }
    if (Date.now() > user.otpExpiresAt.getTime()) {
      throw new BadRequestException('El código OTP ha expirado. Solicita uno nuevo.');
    }
    if (user.otpCode !== dto.otpCode.trim()) {
      throw new BadRequestException('El código OTP ingresado no coincide.');
    }

    const strength = this.evaluatePasswordStrength(dto.nuevaPassword);
    if (!strength.cumpleRegistro) {
      throw new BadRequestException('La nueva contraseña es DÉBIL. Elige nivel Intermedio o Fuerte.');
    }

    user.passwordHash = await bcrypt.hash(dto.nuevaPassword, 10);
    user.fortalezaClave = strength.nivel;
    user.otpCode = null;
    user.otpExpiresAt = null;
    user.failedAttempts = 0;
    user.lockedUntil = null;
    await this.userRepo.save(user);

    await this.auditoriaService.registrarAuditoria({
      usuario: user.nombre,
      rol: user.rol,
      accion: 'RESTABLECIMIENTO_CLAVE_BCRYPT',
      entidad: `Usuario (${user.correo})`,
      detalle: `Contraseña restablecida y encriptada con Bcrypt (Fortaleza: ${strength.nivel}).`,
      valorAnterior: 'hash_anterior',
      valorNuevo: { fortaleza: strength.nivel },
    });

    return { message: 'Contraseña actualizada exitosamente con encriptación Bcrypt.' };
  }

  async listarUsuarios(query: PaginationDto) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const [items, total] = await this.userRepo.findAndCount({
      withDeleted: true,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      items: items.map(({ passwordHash: _ph, otpCode: _otp, ...rest }) => rest),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async softDeleteUsuario(id: string) {
    await this.userRepo.softDelete(id);
    return { message: 'Usuario dado de baja lógica.' };
  }

  async restoreUsuario(id: string) {
    await this.userRepo.restore(id);
    return { message: 'Usuario restaurado.' };
  }
}
