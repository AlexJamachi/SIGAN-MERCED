import { BadRequestException, HttpException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from '../modules/auth/auth.service';
import { DocentesService } from '../modules/docentes/docentes.service';
import { ReportesService } from '../modules/reportes/reportes.service';
import { RolUsuario } from '../common/enums/rol.enum';

describe('SIGAN-MERCED — Pruebas de Seguridad y Reglas Académicas', () => {
  it('clasifica fortaleza de contraseña (Débil / Intermedio / Fuerte) y valida hash Bcrypt', async () => {
    const auth = new AuthService(
      {} as never,
      {} as never,
      { signAsync: jest.fn() } as never,
      { registrarAcceso: jest.fn(), registrarAuditoria: jest.fn() } as never,
    );

    expect(auth.evaluatePasswordStrength('12345').nivel).toBe('Débil');
    expect(auth.evaluatePasswordStrength('12345').cumpleRegistro).toBe(false);
    expect(auth.evaluatePasswordStrength('Merced2026').nivel).toBe('Intermedio');
    expect(auth.evaluatePasswordStrength('Merced#2026').nivel).toBe('Fuerte');

    const hash = await bcrypt.hash('Merced#2026', 10);
    expect(hash.startsWith('$2')).toBe(true);
    expect(await bcrypt.compare('Merced#2026', hash)).toBe(true);
  });

  it('bloquea la cuenta al 3er intento fallido de login', async () => {
    const mockUser = {
      id: 'USR-001',
      nombre: 'Director Test',
      correo: 'direccion@lamercedb.edu.bo',
      rol: RolUsuario.DIRECTOR,
      passwordHash: bcrypt.hashSync('Merced#2026', 8),
      failedAttempts: 2,
      lockedUntil: null,
    };

    const userRepo = {
      findOne: jest.fn().mockResolvedValue(mockUser),
      save: jest.fn().mockImplementation(async (u) => u),
    };
    const auditoria = { registrarAcceso: jest.fn(), registrarAuditoria: jest.fn() };
    const auth = new AuthService(
      userRepo as never,
      {} as never,
      { signAsync: jest.fn() } as never,
      auditoria as never,
    );

    const { captchaId, code } = auth.generateCaptcha();

    await expect(
      auth.loginPersonal(
        {
          identificador: 'direccion@lamercedb.edu.bo',
          password: 'ClaveIncorrecta',
          captchaId,
          captchaCode: code,
        },
        { ip: '127.0.0.1', browser: 'Jest' },
      ),
    ).rejects.toThrow(HttpException);

    expect(mockUser.failedAttempts).toBe(3);
    expect(mockUser.lockedUntil).toBeInstanceOf(Date);
    expect(auditoria.registrarAcceso).toHaveBeenCalledWith(
      expect.objectContaining({ evento: 'BLOQUEO_TEMPORAL' }),
    );
  });

  it('rechaza asignar más de 2 docentes asesores por paralelo', async () => {
    const docentesService = new DocentesService(
      {} as never,
      { delete: jest.fn(), create: jest.fn(), save: jest.fn() } as never,
      { registrarAuditoria: jest.fn() } as never,
    );

    await expect(
      docentesService.asignarAsesoresCurso(
        '4A',
        ['DOC-001', 'DOC-002', 'DOC-003'],
        { nombre: 'Director', rol: 'DIRECTOR' },
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('garantiza aislamiento Anti-IDOR tomando estudianteId solo del JWT y ocultando trimestres no publicados', async () => {
    const reportes = new ReportesService(
      { findOne: jest.fn().mockResolvedValue({ id: 'UE-80730166', nombre: 'U.E. La Merced B' }) } as never,
      { find: jest.fn().mockResolvedValue([{ id: 'MAT-07', codigo: 'MAT-GEN', nombre: 'Matemática', campo: 'Ciencia' }]) } as never,
      { findOne: jest.fn().mockResolvedValue({ id: 'EST-4A-02', cursoId: '4A', apellidos: 'Condori', nombres: 'Erika' }) } as never,
      { findOne: jest.fn().mockResolvedValue({ id: '4A', nombre: '4° de Secundaria A' }) } as never,
      {} as never,
      { find: jest.fn().mockResolvedValue([]) } as never,
      {
        find: jest.fn().mockResolvedValue([
          { materiaId: 'MAT-07', periodo: 'T1', notaFinal: 98 },
          { materiaId: 'MAT-07', periodo: 'T2', notaFinal: 95 },
        ]),
      } as never,
      {
        find: jest.fn().mockResolvedValue([
          { periodo: 'T1', publicado: true },
          { periodo: 'T2', publicado: false },
          { periodo: 'T3', publicado: false },
        ]),
      } as never,
    );

    const boletin = await reportes.obtenerMiBoletinAntiIdor({
      sub: 'EST-4A-02',
      rol: RolUsuario.ESTUDIANTE,
      nombre: 'Condori Erika',
      estudianteId: 'EST-4A-02',
    });

    expect(boletin.materias[0].t1).toBe(98);
    expect(boletin.materias[0].t2).toBeNull();
    expect(boletin.materias[0].t3).toBeNull();
  });
});
