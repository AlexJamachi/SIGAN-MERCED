/* ==========================================================================
   SIGAN-MERCED — SERVICIO DE ESTADO, SEGURIDAD BCRYPT, SOFT-DELETE Y LOGS
   Unidad Educativa "La Merced B" (RUE: 80730166 • Secundaria Humanística)
   ========================================================================== */

import bcrypt from 'bcryptjs';
import { apiRequest, setStoredTokens, clearStoredTokens } from './apiClient';
import {
  INITIAL_INSTITUCION,
  INITIAL_CIERRES_TRIMESTRE,
  INITIAL_MATERIAS,
  INITIAL_DOCENTES,
  INITIAL_CURSOS,
  INITIAL_ESTUDIANTES,
  INITIAL_CALIFICACIONES_MAP,
  INITIAL_AUDITORIA,
  INITIAL_ACCESS_LOGS,
  ROLE_PROFILES
} from '../data/seedData';

const KEYS = {
  VERSION: 'sigan_merced_v3_ready',
  SEED_SIG: 'sigan_merced_seed_sig',
  SEED_SIG_DOC: 'sigan_merced_seed_sig_doc',
  SEED_SIG_MAT: 'sigan_merced_seed_sig_mat',
  SEED_SIG_CUR: 'sigan_merced_seed_sig_cur',
  INSTITUCION: 'sigan_merced_institucion',
  CIERRES: 'sigan_merced_cierres',
  MATERIAS: 'sigan_merced_materias',
  DOCENTES: 'sigan_merced_docentes',
  CURSOS: 'sigan_merced_cursos',
  ESTUDIANTES: 'sigan_merced_estudiantes',
  CALIFICACIONES: 'sigan_merced_calificaciones_map',
  AUDITORIA: 'sigan_merced_auditoria',
  ACCESS_LOGS: 'sigan_merced_access_logs',
  USUARIOS: 'sigan_merced_usuarios_bcrypt',
  LOCKOUT: 'sigan_merced_auth_lockout',
  RECOVERY_OTP: 'sigan_merced_recovery_otp',
  APRECIACIONES: 'sigan_merced_apreciaciones',
  SESSION: 'sigan_merced_session'
};

export const LOCKOUT_MAX_ATTEMPTS = 3;
export const LOCKOUT_DURATION_SECONDS = 40; // 40 segundos para demostración en vivo

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Error guardando estado local:', key, err);
  }
}

export function formatNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function detectBrowserInfo() {
  if (typeof navigator === 'undefined') return 'Navegador Web';
  const ua = navigator.userAgent || '';
  let browser = 'Navegador Web';
  if (ua.includes('Edg/')) {
    const m = ua.match(/Edg\/([\d.]+)/);
    browser = `Edge ${m ? m[1].split('.')[0] : ''}`;
  } else if (ua.includes('Chrome/')) {
    const m = ua.match(/Chrome\/([\d.]+)/);
    browser = `Chrome ${m ? m[1].split('.')[0] : ''}`;
  } else if (ua.includes('Firefox/')) {
    const m = ua.match(/Firefox\/([\d.]+)/);
    browser = `Firefox ${m ? m[1].split('.')[0] : ''}`;
  } else if (ua.includes('Safari/')) {
    browser = 'Safari';
  }

  let os = 'Desktop';
  if (/Android/i.test(ua)) os = 'Android Mobile';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS Mobile';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Linux/i.test(ua)) os = 'Linux';
  else if (/Mac OS/i.test(ua)) os = 'macOS';

  return `${browser.trim()} / ${os}`;
}

// Evaluador de Fortaleza de Contraseña (Débil, Intermedio, Fuerte)
export function evaluatePasswordStrength(password) {
  const pwd = password || '';
  if (!pwd) {
    return {
      nivel: 'Sin definir',
      score: 0,
      porcentaje: 0,
      color: 'var(--text-muted)',
      badgeClass: 'badge-wine',
      cumpleRegistro: false,
      detalle: 'Ingresa una contraseña para evaluar su nivel de seguridad.'
    };
  }

  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasDigit = /\d/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
  const varietyCount = [hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length;

  if (pwd.length >= 10 && varietyCount >= 4) {
    return {
      nivel: 'Fuerte',
      score: 3,
      porcentaje: 100,
      color: 'var(--teal-400)',
      badgeClass: 'badge-teal',
      cumpleRegistro: true,
      detalle: 'Contraseña FUERTE: longitud >= 10 con mayúsculas, minúsculas, números y símbolos.'
    };
  }

  if (pwd.length >= 8 && varietyCount >= 2) {
    return {
      nivel: 'Intermedio',
      score: 2,
      porcentaje: 66,
      color: 'var(--amber-400)',
      badgeClass: 'badge-amber',
      cumpleRegistro: true,
      detalle: 'Contraseña INTERMEDIA: combina letras y números (añade símbolos y 10+ caracteres para Fuerte).'
    };
  }

  return {
    nivel: 'Débil',
    score: 1,
    porcentaje: 33,
    color: 'var(--rose-400)',
    badgeClass: 'badge-rose',
    cumpleRegistro: false,
    detalle: 'Contraseña DÉBIL: menor a 8 caracteres o sin combinación de letras, números y mayúsculas.'
  };
}

function buildSeedUsuariosBcrypt() {
  // Contraseña base institucional precargada: Merced#2026 (encriptada con Bcrypt real)
  const defaultHash = bcrypt.hashSync('Merced#2026', 8);
  return [
    {
      id: 'USR-001',
      nombre: 'Lic. Nelson Boris Monzón',
      correo: 'direccion@lamercedb.edu.bo',
      ci: '3481920-LP',
      rol: 'DIRECTOR',
      passwordHash: defaultHash,
      fortalezaClave: 'Fuerte',
      eliminadoLogico: false,
      deletedAt: null,
      createdAt: '2026-02-01 08:30:00'
    },
    {
      id: 'USR-002',
      nombre: 'Lic. Carmen Rosa Quispe Choque',
      correo: 'secretaria@lamercedb.edu.bo',
      ci: '4910284-LP',
      rol: 'SECRETARIA',
      passwordHash: defaultHash,
      fortalezaClave: 'Fuerte',
      eliminadoLogico: false,
      deletedAt: null,
      createdAt: '2026-02-01 08:35:00'
    },
    {
      id: 'USR-003',
      nombre: 'Prof. Patricia Roxana Vargas Choque',
      correo: 'p.vargas@lamercedb.edu.bo',
      ci: '6048123-LP',
      rol: 'DOCENTE',
      docenteId: 'DOC-001',
      passwordHash: defaultHash,
      fortalezaClave: 'Fuerte',
      eliminadoLogico: false,
      deletedAt: null,
      createdAt: '2026-02-02 09:00:00'
    },
    {
      id: 'USR-004',
      nombre: 'Prof. Javier Gonzalo Paredes Mamani',
      correo: 'j.paredes@lamercedb.edu.bo',
      ci: '4390124-LP',
      rol: 'ASESOR',
      docenteId: 'DOC-002',
      passwordHash: defaultHash,
      fortalezaClave: 'Fuerte',
      eliminadoLogico: false,
      deletedAt: null,
      createdAt: '2026-02-02 09:10:00'
    }
  ];
}

function computeSeedSignatures() {
  return {
    est: JSON.stringify(
      INITIAL_ESTUDIANTES.map((e) => [
        e.id, e.rude, e.apellidos, e.nombres, e.cursoId, e.perfilBase, Boolean(e.eliminadoLogico)
      ])
    ),
    doc: JSON.stringify(
      INITIAL_DOCENTES.map((d) => [d.id, d.ci, d.nombres, d.apellidos, d.cargaHoraria, d.materiasAsignadas, d.cursosAsignados])
    ),
    mat: JSON.stringify(
      INITIAL_MATERIAS.map((m) => [m.id, m.codigo, m.nombre, m.campo, m.horasSemanales])
    ),
    cur: JSON.stringify(
      INITIAL_CURSOS.map((c) => [c.id, c.nombre, c.asesoresIds])
    )
  };
}

export function initializeSiganStorage() {
  const initialized = localStorage.getItem(KEYS.VERSION);
  const sigs = computeSeedSignatures();

  if (!initialized) {
    writeJSON(KEYS.INSTITUCION, INITIAL_INSTITUCION);
    writeJSON(KEYS.CIERRES, INITIAL_CIERRES_TRIMESTRE);
    writeJSON(KEYS.MATERIAS, INITIAL_MATERIAS.map(m => ({ eliminadoLogico: false, ...m })));
    writeJSON(KEYS.DOCENTES, INITIAL_DOCENTES.map(d => ({ eliminadoLogico: false, deletedAt: null, ...d })));
    writeJSON(KEYS.CURSOS, INITIAL_CURSOS);
    writeJSON(KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES.map(e => ({
      eliminadoLogico: false,
      deletedAt: null,
      ...e
    })));
    writeJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
    writeJSON(KEYS.APRECIACIONES, {
      'EST-4A-02': 'Estudiante destacada por su puntualidad, liderazgo colaborativo y excelencia científica.',
      'EST-4A-05': 'Requiere acompañamiento familiar y reforzamiento práctico en Matemática y Física.'
    });
    writeJSON(KEYS.AUDITORIA, INITIAL_AUDITORIA);
    writeJSON(KEYS.ACCESS_LOGS, INITIAL_ACCESS_LOGS);
    writeJSON(KEYS.USUARIOS, buildSeedUsuariosBcrypt());
    writeJSON(KEYS.LOCKOUT, { failedCount: 0, lockedUntil: null });
    writeJSON(KEYS.SESSION, ROLE_PROFILES[0]);
    localStorage.setItem(KEYS.VERSION, '3.0.0');
    localStorage.setItem(KEYS.SEED_SIG, sigs.est);
    localStorage.setItem(KEYS.SEED_SIG_DOC, sigs.doc);
    localStorage.setItem(KEYS.SEED_SIG_MAT, sigs.mat);
    localStorage.setItem(KEYS.SEED_SIG_CUR, sigs.cur);
  } else {
    // Sincronizar automáticamente cualquier colección que se haya editado en `seedData.js`
    if (localStorage.getItem(KEYS.SEED_SIG) !== sigs.est) {
      writeJSON(KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES.map(e => ({ eliminadoLogico: false, deletedAt: null, ...e })));
      writeJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
      localStorage.setItem(KEYS.SEED_SIG, sigs.est);
    }
    if (localStorage.getItem(KEYS.SEED_SIG_DOC) !== sigs.doc) {
      writeJSON(KEYS.DOCENTES, INITIAL_DOCENTES.map(d => ({ eliminadoLogico: false, deletedAt: null, ...d })));
      localStorage.setItem(KEYS.SEED_SIG_DOC, sigs.doc);
    }
    if (localStorage.getItem(KEYS.SEED_SIG_MAT) !== sigs.mat) {
      writeJSON(KEYS.MATERIAS, INITIAL_MATERIAS.map(m => ({ eliminadoLogico: false, ...m })));
      writeJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
      localStorage.setItem(KEYS.SEED_SIG_MAT, sigs.mat);
    }
    if (localStorage.getItem(KEYS.SEED_SIG_CUR) !== sigs.cur) {
      writeJSON(KEYS.CURSOS, INITIAL_CURSOS);
      localStorage.setItem(KEYS.SEED_SIG_CUR, sigs.cur);
    }
  }
}

export function resetAllDemoData() {
  localStorage.removeItem(KEYS.VERSION);
  localStorage.removeItem(KEYS.RECOVERY_OTP);
  initializeSiganStorage();
  return true;
}

// --- Bitácora de Auditoría Académica ---
export function getAuditoriaLogs() {
  return readJSON(KEYS.AUDITORIA, INITIAL_AUDITORIA);
}

export function appendAuditoria({ actor, accion, entidad, detalle, valorAnterior, valorNuevo }) {
  const logs = getAuditoriaLogs();
  const entry = {
    id: `AUD-2026-${String(logs.length + 1).padStart(3, '0')}`,
    fecha: formatNow(),
    usuario: actor?.nombre || 'Sistema SIGAN-MERCED',
    rol: actor?.rol || 'DIRECTOR',
    ip: actor?.rol === 'DIRECTOR' ? '192.168.10.14' : actor?.rol === 'SECRETARIA' ? '192.168.10.18' : '192.168.10.31',
    accion,
    entidad,
    detalle,
    valorAnterior: typeof valorAnterior === 'string' ? valorAnterior : JSON.stringify(valorAnterior),
    valorNuevo: typeof valorNuevo === 'string' ? valorNuevo : JSON.stringify(valorNuevo)
  };
  writeJSON(KEYS.AUDITORIA, [entry, ...logs.slice(0, 120)]);
  return entry;
}

// --- Log de Acceso Oficial (usuario, ip, evento [INGRESO / SALIDA], browser, fechaHora) ---
export function getAccessLogs() {
  return readJSON(KEYS.ACCESS_LOGS, INITIAL_ACCESS_LOGS);
}

export function registrarEventoAcceso({ usuario, rol = 'SIN_SESION', evento, ipCustom = null }) {
  const logs = getAccessLogs();
  const ipByRol =
    rol === 'DIRECTOR'
      ? '192.168.10.14'
      : rol === 'SECRETARIA'
      ? '192.168.10.18'
      : rol === 'ESTUDIANTE'
      ? '181.115.142.88'
      : '192.168.10.31';

  const nuevo = {
    id: `ACC-2026-${String(logs.length + 1).padStart(3, '0')}`,
    usuario,
    rol,
    ip: ipCustom || ipByRol,
    evento, // 'INGRESO' | 'SALIDA' | 'INTENTO_FALLIDO' | 'BLOQUEO_TEMPORAL'
    browser: detectBrowserInfo(),
    fechaHora: formatNow()
  };
  writeJSON(KEYS.ACCESS_LOGS, [nuevo, ...logs.slice(0, 149)]);
  return nuevo;
}

// --- Gestión de Usuarios con Contraseña Encriptada (Bcrypt) y Soft Delete ---
export function getUsuariosSistema({ incluirEliminados = false } = {}) {
  const list = readJSON(KEYS.USUARIOS, []);
  if (incluirEliminados) return list;
  return list.filter(u => !u.eliminadoLogico);
}

export function registrarNuevoUsuario({ nombre, correo, ci, rol, password }, actor = null) {
  const all = getUsuariosSistema({ incluirEliminados: true });
  const cleanEmail = (correo || '').trim().toLowerCase();
  const cleanCi = (ci || '').trim().toUpperCase();

  if (!nombre || nombre.trim().length < 4) {
    return { ok: false, error: 'El nombre completo debe tener al menos 4 caracteres.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Ingresa un correo electrónico válido.' };
  }
  if (!/^\d{5,9}(-[A-Z0-9]{1,3})?$/.test(cleanCi)) {
    return { ok: false, error: 'Formato de CI inválido (ejemplo válido: 6048123-LP).' };
  }
  if (all.some(u => u.correo.toLowerCase() === cleanEmail || u.ci.toUpperCase() === cleanCi)) {
    return { ok: false, error: 'Ya existe un usuario registrado con ese correo o CI.' };
  }

  const evalStrength = evaluatePasswordStrength(password);
  if (evalStrength.nivel === 'Débil') {
    return {
      ok: false,
      error: 'La contraseña es DÉBIL. Debe alcanzar al menos nivel INTERMEDIO o FUERTE para registrarse.'
    };
  }

  // Encriptación real con Bcrypt (sal aleatoria 10 rondas)
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const nuevo = {
    id: `USR-${String(all.length + 1).padStart(3, '0')}`,
    nombre: nombre.trim(),
    correo: cleanEmail,
    ci: cleanCi,
    rol: rol || 'DOCENTE',
    passwordHash,
    fortalezaClave: evalStrength.nivel,
    eliminadoLogico: false,
    deletedAt: null,
    createdAt: formatNow()
  };

  writeJSON(KEYS.USUARIOS, [nuevo, ...all]);
  appendAuditoria({
    actor: actor || { nombre: nuevo.nombre, rol: nuevo.rol },
    accion: 'REGISTRO_USUARIO_ENCRIPTADO',
    entidad: `Usuario (${nuevo.correo})`,
    detalle: `Alta de cuenta con rol ${nuevo.rol}, fortaleza ${nuevo.fortalezaClave} y hash Bcrypt.`,
    valorAnterior: 'null',
    valorNuevo: { correo: nuevo.correo, rol: nuevo.rol, hashPrefix: passwordHash.slice(0, 22) + '...' }
  });

  return { ok: true, usuario: nuevo };
}

export function toggleSoftDeleteUsuario(userId, eliminar = true, actor = null) {
  const all = getUsuariosSistema({ incluirEliminados: true });
  const idx = all.findIndex(u => u.id === userId);
  if (idx === -1) return { ok: false };
  all[idx] = {
    ...all[idx],
    eliminadoLogico: eliminar,
    deletedAt: eliminar ? formatNow() : null
  };
  writeJSON(KEYS.USUARIOS, all);
  appendAuditoria({
    actor,
    accion: eliminar ? 'BAJA_LOGICA_USUARIO' : 'RESTAURAR_USUARIO',
    entidad: `Usuario (${all[idx].correo})`,
    detalle: eliminar ? 'Eliminación lógica de cuenta de usuario.' : 'Restauración de cuenta de usuario.',
    valorAnterior: { eliminadoLogico: !eliminar },
    valorNuevo: { eliminadoLogico: eliminar }
  });
  return { ok: true };
}

// --- Bloqueo por 3 Intentos Fallidos ---
export function getLockoutState() {
  const state = readJSON(KEYS.LOCKOUT, { failedCount: 0, lockedUntil: null });
  if (state.lockedUntil && Date.now() >= state.lockedUntil) {
    const clean = { failedCount: 0, lockedUntil: null };
    writeJSON(KEYS.LOCKOUT, clean);
    return { ...clean, isLocked: false, remainingSeconds: 0 };
  }
  const remainingSeconds = state.lockedUntil
    ? Math.max(0, Math.ceil((state.lockedUntil - Date.now()) / 1000))
    : 0;
  return {
    ...state,
    isLocked: remainingSeconds > 0,
    remainingSeconds
  };
}

function registerFailedLoginAttempt(identificadorLabel) {
  const current = getLockoutState();
  const nextCount = (current.failedCount || 0) + 1;

  if (nextCount >= LOCKOUT_MAX_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_DURATION_SECONDS * 1000;
    writeJSON(KEYS.LOCKOUT, { failedCount: LOCKOUT_MAX_ATTEMPTS, lockedUntil });
    registrarEventoAcceso({
      usuario: `${identificadorLabel} (Cuenta bloqueada tras 3 fallos)`,
      rol: 'BLOQUEADO',
      evento: 'BLOQUEO_TEMPORAL'
    });
    return {
      locked: true,
      failedCount: LOCKOUT_MAX_ATTEMPTS,
      remainingSeconds: LOCKOUT_DURATION_SECONDS
    };
  }

  writeJSON(KEYS.LOCKOUT, { failedCount: nextCount, lockedUntil: null });
  registrarEventoAcceso({
    usuario: `${identificadorLabel} (Intento fallido ${nextCount}/${LOCKOUT_MAX_ATTEMPTS})`,
    rol: 'NO_AUTENTICADO',
    evento: 'INTENTO_FALLIDO'
  });
  return {
    locked: false,
    failedCount: nextCount,
    remainingAttempts: LOCKOUT_MAX_ATTEMPTS - nextCount
  };
}

export function clearLockoutState() {
  writeJSON(KEYS.LOCKOUT, { failedCount: 0, lockedUntil: null });
}

// --- Recuperación de Contraseña (¿Olvidaste tu contraseña? vía OTP Temporal) ---
export function solicitarCodigoRecuperacion(identificador) {
  const clean = (identificador || '').trim().toLowerCase();
  if (!clean) {
    return { ok: false, error: 'Ingresa tu correo institucional o número de CI registrado.' };
  }
  const usuarios = getUsuariosSistema({ incluirEliminados: false });
  const target = usuarios.find(
    u => u.correo.toLowerCase() === clean || u.ci.toLowerCase() === clean
  );

  if (!target) {
    return { ok: false, error: 'No existe una cuenta activa asociada a ese correo o CI.' };
  }

  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  const payload = {
    userId: target.id,
    correo: target.correo,
    nombre: target.nombre,
    otpCode,
    expiresAt: Date.now() + 15 * 60 * 1000 // 15 minutos
  };
  writeJSON(KEYS.RECOVERY_OTP, payload);

  appendAuditoria({
    actor: { nombre: target.nombre, rol: target.rol },
    accion: 'SOLICITUD_RECUPERACION_CLAVE',
    entidad: `Usuario (${target.correo})`,
    detalle: 'Emisión de token OTP temporal (vigencia 15 min) para restablecimiento de contraseña.',
    valorAnterior: 'activa',
    valorNuevo: 'OTP_EMITIDO'
  });

  return {
    ok: true,
    correoDestino: target.correo,
    nombreUsuario: target.nombre,
    otpSimulado: otpCode,
    vigenciaMinutos: 15
  };
}

export function confirmarRecuperacionConOtp(otpIngresado, nuevaPassword) {
  const saved = readJSON(KEYS.RECOVERY_OTP, null);
  if (!saved) {
    return { ok: false, error: 'Primero solicita un código de recuperación.' };
  }
  if (Date.now() > saved.expiresAt) {
    localStorage.removeItem(KEYS.RECOVERY_OTP);
    return { ok: false, error: 'El código de recuperación ha expirado. Solicita uno nuevo.' };
  }
  if (String(otpIngresado).trim() !== String(saved.otpCode)) {
    return { ok: false, error: 'El código OTP de 6 dígitos no es correcto.' };
  }

  const strength = evaluatePasswordStrength(nuevaPassword);
  if (strength.nivel === 'Débil') {
    return {
      ok: false,
      error: 'La nueva contraseña es DÉBIL. Elige una de nivel INTERMEDIO o FUERTE.'
    };
  }

  const all = getUsuariosSistema({ incluirEliminados: true });
  const idx = all.findIndex(u => u.id === saved.userId);
  if (idx === -1) return { ok: false, error: 'Usuario no encontrado.' };

  const newHash = bcrypt.hashSync(nuevaPassword, bcrypt.genSaltSync(10));
  all[idx] = {
    ...all[idx],
    passwordHash: newHash,
    fortalezaClave: strength.nivel
  };
  writeJSON(KEYS.USUARIOS, all);
  localStorage.removeItem(KEYS.RECOVERY_OTP);
  clearLockoutState();

  appendAuditoria({
    actor: { nombre: all[idx].nombre, rol: all[idx].rol },
    accion: 'RESTABLECIMIENTO_CLAVE_BCRYPT',
    entidad: `Usuario (${all[idx].correo})`,
    detalle: `Contraseña restablecida con éxito (Fortaleza: ${strength.nivel}) y encriptada con Bcrypt.`,
    valorAnterior: 'hash_anterior',
    valorNuevo: { fortaleza: strength.nivel, hashPrefix: newHash.slice(0, 22) + '...' }
  });

  return { ok: true, correo: all[idx].correo };
}

// --- Sesión Activa, Ingreso y Salida ---
export function getActiveSession() {
  const session = readJSON(KEYS.SESSION, null);
  if (!session) return null;
  const inst = getInstitucion();
  if (session.rol === 'DIRECTOR' && session.usuario === 'direccion@lamercedb.edu.bo') {
    return { ...session, nombre: inst.directorActual };
  }
  return session;
}

export function setActiveSession(sessionObj) {
  writeJSON(KEYS.SESSION, sessionObj);
  return getActiveSession();
}

export function logoutActiveSession() {
  const prev = getActiveSession();
  if (prev) {
    const identificador = prev.usuario || (prev.rude ? `RUDE ${prev.rude}` : prev.rol);
    registrarEventoAcceso({
      usuario: `${prev.nombre} (${identificador})`,
      rol: prev.rol,
      evento: 'SALIDA'
    });
  }
  // Notificar al backend si existe sesión JWT activa (sin bloquear salida local)
  apiRequest('/auth/logout', { method: 'POST' }).catch(() => null);
  clearStoredTokens();
  localStorage.removeItem(KEYS.SESSION);
  return null;
}

export function switchRoleDemo(rol, customEstId = null) {
  const prev = getActiveSession();
  if (prev) {
    const prevId = prev.usuario || (prev.rude ? `RUDE ${prev.rude}` : prev.rol);
    registrarEventoAcceso({
      usuario: `${prev.nombre} (${prevId})`,
      rol: prev.rol,
      evento: 'SALIDA'
    });
  }

  const inst = getInstitucion();
  clearLockoutState();

  if (rol === 'ESTUDIANTE') {
    const estudiantes = getEstudiantes();
    const target = (customEstId && estudiantes.find(e => e.id === customEstId)) ||
      estudiantes.find(e => e.id === 'EST-4A-02') ||
      estudiantes[0];
    const session = setActiveSession({
      rol: 'ESTUDIANTE',
      etiquetaRol: 'Portal Estudiantil',
      estudianteId: target.id,
      rude: target.rude,
      fechaNacimiento: target.fechaNacimiento,
      cursoId: target.cursoId,
      nombre: `${target.apellidos} ${target.nombres}`,
      detalle: 'Consulta individual aislada por sesión (Anti-IDOR)',
      permisosResumen: 'Mi Boletín (Solo trimestres cerrados)'
    });
    registrarEventoAcceso({
      usuario: `${session.nombre} (RUDE ${target.rude})`,
      rol: 'ESTUDIANTE',
      evento: 'INGRESO'
    });
    return session;
  }

  const found = ROLE_PROFILES.find(r => r.rol === rol) || ROLE_PROFILES[0];
  const synced = found.rol === 'DIRECTOR' ? { ...found, nombre: inst.directorActual } : found;
  const saved = setActiveSession(synced);
  registrarEventoAcceso({
    usuario: `${saved.nombre} (${saved.usuario || saved.rol})`,
    rol: saved.rol,
    evento: 'INGRESO'
  });
  return saved;
}

export function loginInstitucional(identificador, password) {
  const lock = getLockoutState();
  if (lock.isLocked) {
    return {
      ok: false,
      locked: true,
      remainingSeconds: lock.remainingSeconds,
      error: `Acceso bloqueado temporalmente por 3 intentos fallidos. Intenta en ${lock.remainingSeconds}s.`
    };
  }

  const clean = (identificador || '').trim().toLowerCase();
  if (!clean || !password) {
    return { ok: false, error: 'Ingresa tu correo institucional o CI y contraseña.' };
  }

  const usuarios = getUsuariosSistema({ incluirEliminados: false });
  const userMatch = usuarios.find(
    u => u.correo.toLowerCase() === clean || u.ci.toLowerCase() === clean
  );

  if (!userMatch) {
    const fail = registerFailedLoginAttempt(clean);
    return {
      ok: false,
      locked: fail.locked,
      remainingSeconds: fail.remainingSeconds,
      failedCount: fail.failedCount,
      error: fail.locked
        ? `¡3 intentos fallidos alcanzados! Aplicación bloqueada por ${fail.remainingSeconds} segundos.`
        : `Usuario no encontrado o inactivo. Intento fallido ${fail.failedCount} de ${LOCKOUT_MAX_ATTEMPTS}.`
    };
  }

  const validPass = bcrypt.compareSync(password, userMatch.passwordHash);
  if (!validPass) {
    const fail = registerFailedLoginAttempt(userMatch.correo);
    return {
      ok: false,
      locked: fail.locked,
      remainingSeconds: fail.remainingSeconds,
      failedCount: fail.failedCount,
      error: fail.locked
        ? `¡3 intentos fallidos alcanzados! Aplicación bloqueada por ${fail.remainingSeconds} segundos.`
        : `Contraseña incorrecta. Intento fallido ${fail.failedCount} de ${LOCKOUT_MAX_ATTEMPTS}.`
    };
  }

  // Registrar salida previa si había sesión abierta
  const prev = getActiveSession();
  if (prev) {
    registrarEventoAcceso({
      usuario: `${prev.nombre} (${prev.usuario || prev.rude || prev.rol})`,
      rol: prev.rol,
      evento: 'SALIDA'
    });
  }

  clearLockoutState();
  const inst = getInstitucion();
  const session = setActiveSession({
    rol: userMatch.rol,
    etiquetaRol: userMatch.rol,
    usuario: userMatch.correo,
    ci: userMatch.ci,
    docenteId: userMatch.docenteId || null,
    nombre: userMatch.rol === 'DIRECTOR' && userMatch.correo === 'direccion@lamercedb.edu.bo'
      ? inst.directorActual
      : userMatch.nombre,
    detalle: `Sesión verificada con Bcrypt (${userMatch.correo})`
  });

  registrarEventoAcceso({
    usuario: `${session.nombre} (${userMatch.correo})`,
    rol: session.rol,
    evento: 'INGRESO'
  });

  // Sincronización en segundo plano con NestJS si está encendido para emitir JWT real
  apiRequest('/auth/captcha', { method: 'GET', timeoutMs: 1200 })
    .then((cap) => {
      if (cap.ok && cap.data?.captchaId) {
        return apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            identificador: userMatch.correo,
            password,
            captchaId: cap.data.captchaId,
            captchaCode: cap.data.code
          })
        });
      }
      return null;
    })
    .then((res) => {
      if (res?.ok && res.data?.accessToken) {
        setStoredTokens(res.data.accessToken);
      }
    })
    .catch(() => null);

  return { ok: true, session };
}

export function loginEstudianteRude(rude, fechaNacimiento) {
  const lock = getLockoutState();
  if (lock.isLocked) {
    return {
      ok: false,
      locked: true,
      remainingSeconds: lock.remainingSeconds,
      error: `Acceso bloqueado temporalmente. Espera ${lock.remainingSeconds}s.`
    };
  }

  const cleanRude = (rude || '').trim();
  const cleanFecha = (fechaNacimiento || '').trim();
  const estudiantes = getEstudiantes();

  const est = estudiantes.find(
    e => e.rude === cleanRude && e.fechaNacimiento === cleanFecha
  );

  if (!est) {
    const fail = registerFailedLoginAttempt(`RUDE:${cleanRude || 'desconocido'}`);
    return {
      ok: false,
      locked: fail.locked,
      remainingSeconds: fail.remainingSeconds,
      failedCount: fail.failedCount,
      error: fail.locked
        ? `¡3 intentos fallidos alcanzados! Aplicación bloqueada por ${fail.remainingSeconds} segundos.`
        : `Código RUDE o Fecha de Nacimiento inválidos. Intento ${fail.failedCount} de ${LOCKOUT_MAX_ATTEMPTS}.`
    };
  }

  const session = switchRoleDemo('ESTUDIANTE', est.id);

  // Sincronización en segundo plano con NestJS si está encendido para emitir JWT real
  apiRequest('/auth/captcha', { method: 'GET', timeoutMs: 1200 })
    .then((cap) => {
      if (cap.ok && cap.data?.captchaId) {
        return apiRequest('/auth/login-estudiante', {
          method: 'POST',
          body: JSON.stringify({
            rude: cleanRude,
            fechaNacimiento: cleanFecha,
            captchaId: cap.data.captchaId,
            captchaCode: cap.data.code
          })
        });
      }
      return null;
    })
    .then((res) => {
      if (res?.ok && res.data?.accessToken) {
        setStoredTokens(res.data.accessToken);
      }
    })
    .catch(() => null);

  return { ok: true, session };
}

// --- 1. Institución y Cierres Trimestrales ---
export function getInstitucion() {
  const stored = readJSON(KEYS.INSTITUCION, INITIAL_INSTITUCION);
  const merged = { ...INITIAL_INSTITUCION, ...stored };
  // Migrar dirección genérica previa a la dirección exacta verificada
  if (!stored?.latitud || stored?.direccion === 'Av. Principal Villa La Merced, Zona Villa La Merced') {
    merged.direccion = INITIAL_INSTITUCION.direccion;
    merged.distritoEducativo = INITIAL_INSTITUCION.distritoEducativo;
    merged.macrodistrito = INITIAL_INSTITUCION.macrodistrito;
    merged.zona = INITIAL_INSTITUCION.zona;
    merged.codigoEdificioEscolar = INITIAL_INSTITUCION.codigoEdificioEscolar;
    merged.referenciaUbicacion = INITIAL_INSTITUCION.referenciaUbicacion;
    merged.latitud = INITIAL_INSTITUCION.latitud;
    merged.longitud = INITIAL_INSTITUCION.longitud;
    merged.coordenadasDMS = INITIAL_INSTITUCION.coordenadasDMS;
    merged.googleMapsUrl = INITIAL_INSTITUCION.googleMapsUrl;
  }
  return merged;
}

export function saveInstitucion(newInfo, actor = null) {
  const prev = getInstitucion();
  const updated = { ...prev, ...newInfo };
  writeJSON(KEYS.INSTITUCION, updated);

  if (prev.directorActual !== updated.directorActual) {
    appendAuditoria({
      actor,
      accion: 'CAMBIO_AUTORIDAD_DIRECCION',
      entidad: 'Institucion (U.E. La Merced B)',
      detalle: `Actualización dinámica de autoridad en ejercicio a ${updated.directorActual}.`,
      valorAnterior: { directorActual: prev.directorActual },
      valorNuevo: { directorActual: updated.directorActual }
    });
  }
  return updated;
}

export function getCierresTrimestre() {
  return readJSON(KEYS.CIERRES, INITIAL_CIERRES_TRIMESTRE);
}

export function setEstadoCierreTrimestre(periodo, cerrar, actor = null) {
  const cierres = getCierresTrimestre();
  const prev = cierres[periodo];
  const inst = getInstitucion();

  const next = {
    ...prev,
    cerrado: Boolean(cerrar),
    publicado: Boolean(cerrar),
    fechaCierre: cerrar ? formatNow().slice(0, 16) : null,
    cerradoPor: cerrar ? (actor?.nombre || inst.directorActual) : null
  };

  const allNext = { ...cierres, [periodo]: next };
  writeJSON(KEYS.CIERRES, allNext);

  appendAuditoria({
    actor,
    accion: cerrar ? 'CIERRE_TRIMESTRE' : 'REAPERTURA_TRIMESTRE',
    entidad: `CierreTrimestre (${periodo})`,
    detalle: cerrar
      ? `Cierre oficial de ${prev.nombre}: bloqueo docente y publicación estudiantil.`
      : `Reapertura excepcional de ${prev.nombre} por Dirección.`,
    valorAnterior: { periodo, cerrado: prev.cerrado },
    valorNuevo: { periodo, cerrado: next.cerrado }
  });

  return allNext;
}

// --- 2. Materias (Asignaturas Humanísticas con CRUD completo y Baja Lógica) ---
export function getMaterias({ incluirEliminadas = false } = {}) {
  const list = readJSON(KEYS.MATERIAS, INITIAL_MATERIAS);
  if (incluirEliminadas) return list;
  return list.filter(m => !m.eliminadoLogico);
}

export function saveMateria(materiaData, actor = null) {
  const list = getMaterias({ incluirEliminadas: true });
  const estudiantes = readJSON(KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES);
  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
  const isNew = !materiaData.id;
  let saved;

  if (!isNew) {
    const idx = list.findIndex(m => m.id === materiaData.id);
    saved = idx !== -1 ? { ...list[idx], ...materiaData } : materiaData;
    if (idx !== -1) list[idx] = saved;
    else list.push(saved);
  } else {
    saved = {
      eliminadoLogico: false,
      color: '#C92A6B',
      ...materiaData,
      nombreCorto: materiaData.nombreCorto || materiaData.nombre,
      id: `MAT-${String(list.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-2)}`,
      orden: list.length + 1
    };
    list.push(saved);

    // Inicializar notas base de la nueva materia para todos los estudiantes
    estudiantes.forEach((est) => {
      const base = Number(est.perfilBase ?? 76);
      const saber = Math.min(35, Math.max(8, Math.round(base * 0.35)));
      const hacer = Math.min(35, Math.max(8, Math.round(base * 0.35)));
      const serDecidir = Math.min(20, Math.max(5, Math.round(base * 0.20)));
      const auto = Math.min(10, Math.max(3, base - (saber + hacer + serDecidir)));
      const notaFinal = saber + hacer + serDecidir + auto;
      ['T1', 'T2', 'T3'].forEach((per) => {
        const key = `${est.id}__${saved.id}__${per}`;
        califMap[key] = {
          id: `CAL-${key}`,
          estudianteId: est.id,
          cursoId: est.cursoId,
          materiaId: saved.id,
          periodo: per,
          saber,
          hacer,
          serDecidir,
          auto,
          notaFinal,
          estado: notaFinal >= 51 ? 'Aprobado' : 'Reprobado'
        };
      });
    });
    writeJSON(KEYS.CALIFICACIONES, califMap);
  }

  writeJSON(KEYS.MATERIAS, list);
  if (actor) {
    appendAuditoria({
      actor,
      accion: isNew ? 'ALTA_MATERIA_CURRICULAR' : 'ACTUALIZAR_MALLA_CURRICULAR',
      entidad: `Materia (${saved.codigo})`,
      detalle: `${isNew ? 'Incorporación' : 'Ajuste'} de asignatura: ${saved.nombre}.`,
      valorAnterior: isNew ? 'null' : 'previo',
      valorNuevo: { codigo: saved.codigo, horas: saved.horasSemanales }
    });
  }
  return saved;
}

export function toggleDeleteMateria(materiaId, eliminar = true, actor = null) {
  const list = getMaterias({ incluirEliminadas: true });
  const idx = list.findIndex(m => m.id === materiaId);
  if (idx === -1) return false;
  list[idx] = {
    ...list[idx],
    eliminadoLogico: eliminar,
    deletedAt: eliminar ? formatNow() : null
  };
  writeJSON(KEYS.MATERIAS, list);
  if (actor) {
    appendAuditoria({
      actor,
      accion: eliminar ? 'BAJA_LOGICA_MATERIA' : 'RESTAURAR_MATERIA',
      entidad: `Materia (${list[idx].codigo})`,
      detalle: `${eliminar ? 'Baja lógica' : 'Restauración'} de materia: ${list[idx].nombre}.`,
      valorAnterior: { eliminadoLogico: !eliminar },
      valorNuevo: { eliminadoLogico: eliminar }
    });
  }
  return true;
}

// --- 3. Cursos (18 Paralelos 1A..6C) y Asesorías (1 a 2 Tutores) ---
export function getCursos() {
  return readJSON(KEYS.CURSOS, INITIAL_CURSOS);
}

export function updateCursoAsesores(cursoId, asesoresIds, actor = null) {
  if (!Array.isArray(asesoresIds) || asesoresIds.length > 2) {
    return { ok: false, error: 'Cada paralelo admite como máximo 2 docentes asesores.' };
  }
  const uniqueIds = Array.from(new Set(asesoresIds.filter(Boolean)));
  const cursos = getCursos();
  const idx = cursos.findIndex(c => c.id === cursoId);
  if (idx === -1) return { ok: false, error: 'Curso no encontrado.' };

  const prevAsesores = cursos[idx].asesoresIds || [];
  cursos[idx] = { ...cursos[idx], asesoresIds: uniqueIds };
  writeJSON(KEYS.CURSOS, cursos);

  appendAuditoria({
    actor,
    accion: 'ASIGNACION_ASESORIA',
    entidad: `AsesoriaCurso (${cursos[idx].nombre})`,
    detalle: `Actualización de tutores (${uniqueIds.length}/2 asesores).`,
    valorAnterior: { asesoresIds: prevAsesores },
    valorNuevo: { asesoresIds: uniqueIds }
  });

  return { ok: true, curso: cursos[idx] };
}

// --- 4. Plantel Docente (con Eliminación Lógica / Soft Delete) ---
export function getDocentes({ incluirEliminados = false } = {}) {
  const list = readJSON(KEYS.DOCENTES, INITIAL_DOCENTES);
  if (incluirEliminados) return list;
  return list.filter(d => !d.eliminadoLogico);
}

export function saveDocente(docenteData, actor = null) {
  const docentes = getDocentes({ incluirEliminados: true });
  let saved;
  if (docenteData.id) {
    const idx = docentes.findIndex(d => d.id === docenteData.id);
    saved = idx !== -1 ? { ...docentes[idx], ...docenteData } : docenteData;
    if (idx !== -1) docentes[idx] = saved;
    else docentes.push(saved);
  } else {
    saved = {
      estado: 'Activo',
      eliminadoLogico: false,
      deletedAt: null,
      materiasAsignadas: ['MAT-07'],
      cursosAsignados: ['1A'],
      ...docenteData,
      id: `DOC-${String(docentes.length + 1).padStart(3, '0')}`
    };
    docentes.push(saved);
  }
  writeJSON(KEYS.DOCENTES, docentes);

  if (actor) {
    appendAuditoria({
      actor,
      accion: docenteData.id ? 'EDITAR_DOCENTE' : 'ALTA_DOCENTE',
      entidad: `Docente (${saved.ci})`,
      detalle: `Registro/actualización docente: ${saved.nombres} ${saved.apellidos}.`,
      valorAnterior: docenteData.id || 'null',
      valorNuevo: { ci: saved.ci, cargaHoraria: saved.cargaHoraria }
    });
  }
  return saved;
}

export function deleteDocente(docenteId, actor = null) {
  const docentes = getDocentes({ incluirEliminados: true });
  const idx = docentes.findIndex(d => d.id === docenteId);
  if (idx === -1) return false;

  const target = docentes[idx];
  docentes[idx] = {
    ...target,
    eliminadoLogico: true,
    estado: 'Baja Lógica',
    deletedAt: formatNow(),
    eliminadoPor: actor?.nombre || 'Dirección'
  };
  writeJSON(KEYS.DOCENTES, docentes);

  appendAuditoria({
    actor,
    accion: 'BAJA_LOGICA_DOCENTE',
    entidad: `Docente (${target.ci})`,
    detalle: `Eliminación lógica (Soft Delete) de ${target.nombres} ${target.apellidos} preservando historial.`,
    valorAnterior: { eliminadoLogico: false, estado: target.estado },
    valorNuevo: { eliminadoLogico: true, deletedAt: docentes[idx].deletedAt }
  });
  return true;
}

export function restoreDocente(docenteId, actor = null) {
  const docentes = getDocentes({ incluirEliminados: true });
  const idx = docentes.findIndex(d => d.id === docenteId);
  if (idx === -1) return false;

  docentes[idx] = {
    ...docentes[idx],
    eliminadoLogico: false,
    estado: 'Activo',
    deletedAt: null
  };
  writeJSON(KEYS.DOCENTES, docentes);

  appendAuditoria({
    actor,
    accion: 'RESTAURAR_DOCENTE',
    entidad: `Docente (${docentes[idx].ci})`,
    detalle: `Reactivación desde papelera lógica de ${docentes[idx].nombres} ${docentes[idx].apellidos}.`,
    valorAnterior: { eliminadoLogico: true },
    valorNuevo: { eliminadoLogico: false, estado: 'Activo' }
  });
  return true;
}

// --- 5. Padrón Estudiantil RUDE (con Eliminación Lógica / Soft Delete y Validación) ---
export function getEstudiantes(cursoId = null, { soloEliminados = false, incluirEliminados = false } = {}) {
  let list = readJSON(KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES);
  if (soloEliminados) {
    list = list.filter(e => Boolean(e.eliminadoLogico));
  } else if (!incluirEliminados) {
    list = list.filter(e => !e.eliminadoLogico);
  }
  if (cursoId && cursoId !== 'Todos') {
    list = list.filter(e => e.cursoId === cursoId);
  }
  return list;
}

export function saveEstudiante(estData, actor = null) {
  const list = getEstudiantes(null, { incluirEliminados: true });
  const materias = getMaterias();
  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
  const isNew = !estData.id;

  // Verificar duplicidad de RUDE
  const duplicateRude = list.find(
    e => e.rude === estData.rude.trim() && e.id !== estData.id
  );
  if (duplicateRude) {
    return { ok: false, error: `El código RUDE ${estData.rude} ya pertenece a otro estudiante.` };
  }

  let saved;
  if (!isNew) {
    const idx = list.findIndex(e => e.id === estData.id);
    saved = idx !== -1 ? { ...list[idx], ...estData } : estData;
    if (idx !== -1) list[idx] = saved;
    else list.push(saved);
  } else {
    const countInCourse = list.filter(e => e.cursoId === estData.cursoId).length + 1;
    saved = {
      estado: 'Efectivo',
      eliminadoLogico: false,
      deletedAt: null,
      perfilBase: 75,
      ...estData,
      rude: estData.rude.trim(),
      id: `EST-${estData.cursoId}-${String(countInCourse).padStart(2, '0')}-${Date.now().toString().slice(-3)}`
    };
    list.unshift(saved);

    materias.forEach((mat) => {
      ['T1', 'T2', 'T3'].forEach((per) => {
        const key = `${saved.id}__${mat.id}__${per}`;
        califMap[key] = {
          id: `CAL-${key}`,
          estudianteId: saved.id,
          cursoId: saved.cursoId,
          materiaId: mat.id,
          periodo: per,
          saber: 25,
          hacer: 25,
          serDecidir: 15,
          auto: 8,
          notaFinal: 73,
          estado: 'Aprobado'
        };
      });
    });
    writeJSON(KEYS.CALIFICACIONES, califMap);
  }

  writeJSON(KEYS.ESTUDIANTES, list);

  appendAuditoria({
    actor,
    accion: isNew ? 'ALTA_ESTUDIANTE_RUDE' : 'ACTUALIZAR_ESTUDIANTE_RUDE',
    entidad: `Estudiante (RUDE ${saved.rude})`,
    detalle: `${isNew ? 'Filiación RUDE' : 'Actualización'} de ${saved.apellidos} ${saved.nombres} (${saved.cursoId}).`,
    valorAnterior: isNew ? 'null' : { id: saved.id },
    valorNuevo: { rude: saved.rude, cursoId: saved.cursoId }
  });

  return { ok: true, estudiante: saved };
}

// Eliminación Lógica (Soft Delete: deleted_at != null, conserva historial de notas)
export function deleteEstudiante(estId, actor = null, motivo = 'Traslado / Baja Lógica') {
  const list = getEstudiantes(null, { incluirEliminados: true });
  const idx = list.findIndex(e => e.id === estId);
  if (idx === -1) return false;

  const target = list[idx];
  const now = formatNow();
  list[idx] = {
    ...target,
    eliminadoLogico: true,
    deletedAt: now,
    eliminadoPor: actor?.nombre || 'Secretaría',
    estado: `Baja Lógica (${motivo})`
  };
  writeJSON(KEYS.ESTUDIANTES, list);

  appendAuditoria({
    actor,
    accion: 'ELIMINACION_LOGICA_RUDE',
    entidad: `Estudiante (RUDE ${target.rude})`,
    detalle: `Baja lógica de ${target.apellidos} ${target.nombres} (${target.cursoId}) sin borrado físico.`,
    valorAnterior: { eliminadoLogico: false, estado: target.estado },
    valorNuevo: { eliminadoLogico: true, deletedAt: now }
  });
  return true;
}

export function restoreEstudiante(estId, actor = null) {
  const list = getEstudiantes(null, { incluirEliminados: true });
  const idx = list.findIndex(e => e.id === estId);
  if (idx === -1) return false;

  const target = list[idx];
  list[idx] = {
    ...target,
    eliminadoLogico: false,
    deletedAt: null,
    eliminadoPor: null,
    estado: 'Efectivo'
  };
  writeJSON(KEYS.ESTUDIANTES, list);

  appendAuditoria({
    actor,
    accion: 'RESTAURAR_ESTUDIANTE_RUDE',
    entidad: `Estudiante (RUDE ${target.rude})`,
    detalle: `Restauración de registro lógico de ${target.apellidos} ${target.nombres} en ${target.cursoId}.`,
    valorAnterior: { eliminadoLogico: true, deletedAt: target.deletedAt },
    valorNuevo: { eliminadoLogico: false, estado: 'Efectivo' }
  });
  return true;
}

// --- 6. Cuaderno Pedagógico Digital (35 / 35 / 20 / 10) ---
export function evaluarCondicion(notaFinal) {
  if (notaFinal >= 51) return 'APROBADO';
  if (notaFinal >= 40) return 'RIESGO';
  return 'REPROBADO';
}

export function getPlanillaCursoMateria(cursoId, materiaId, periodo) {
  const alumnos = getEstudiantes(cursoId).slice().sort((a, b) =>
    `${a.apellidos} ${a.nombres}`.localeCompare(`${b.apellidos} ${b.nombres}`)
  );
  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);

  return alumnos.map((est) => {
    const key = `${est.id}__${materiaId}__${periodo}`;
    const reg = califMap[key] || {
      saber: 0,
      hacer: 0,
      serDecidir: 0,
      auto: 0,
      notaFinal: 0,
      estado: 'Reprobado'
    };
    const notaFinal = reg.saber + reg.hacer + reg.serDecidir + reg.auto;
    return {
      estudianteId: est.id,
      rude: est.rude,
      ci: est.ci,
      apellidos: est.apellidos,
      nombres: est.nombres,
      nombreCompleto: `${est.apellidos}, ${est.nombres}`,
      cursoId: est.cursoId,
      saber: reg.saber,
      hacer: reg.hacer,
      serDecidir: reg.serDecidir,
      auto: reg.auto,
      notaFinal,
      condicion: evaluarCondicion(notaFinal)
    };
  });
}

export function actualizarNotaEnVivo(cursoId, materiaId, periodo, row) {
  const cierres = getCierresTrimestre();
  if (cierres[periodo]?.cerrado) return false;

  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
  const saber = Math.min(35, Math.max(0, Math.round(Number(row.saber) || 0)));
  const hacer = Math.min(35, Math.max(0, Math.round(Number(row.hacer) || 0)));
  const serDecidir = Math.min(20, Math.max(0, Math.round(Number(row.serDecidir) || 0)));
  const auto = Math.min(10, Math.max(0, Math.round(Number(row.auto) || 0)));
  const notaFinal = saber + hacer + serDecidir + auto;
  const key = `${row.estudianteId}__${materiaId}__${periodo}`;

  califMap[key] = {
    id: `CAL-${key}`,
    estudianteId: row.estudianteId,
    cursoId,
    materiaId,
    periodo,
    saber,
    hacer,
    serDecidir,
    auto,
    notaFinal,
    estado: notaFinal >= 51 ? 'Aprobado' : 'Reprobado'
  };
  writeJSON(KEYS.CALIFICACIONES, califMap);
  return true;
}

export function guardarPlanillaCursoMateria(cursoId, materiaId, periodo, rows, actor = null) {
  const cierres = getCierresTrimestre();
  if (cierres[periodo]?.cerrado) {
    return {
      ok: false,
      error: `El periodo ${periodo} se encuentra CERRADO por Dirección. Edición bloqueada.`
    };
  }

  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
  const materias = getMaterias();
  const matNombre = materias.find(m => m.id === materiaId)?.codigo || materiaId;
  let cambiosCount = 0;
  let sampleCambio = null;

  rows.forEach((row) => {
    const saber = Math.min(35, Math.max(0, Math.round(Number(row.saber) || 0)));
    const hacer = Math.min(35, Math.max(0, Math.round(Number(row.hacer) || 0)));
    const serDecidir = Math.min(20, Math.max(0, Math.round(Number(row.serDecidir) || 0)));
    const auto = Math.min(10, Math.max(0, Math.round(Number(row.auto) || 0)));
    const notaFinal = saber + hacer + serDecidir + auto;
    const estado = notaFinal >= 51 ? 'Aprobado' : 'Reprobado';

    const key = `${row.estudianteId}__${materiaId}__${periodo}`;
    const prev = califMap[key];

    if (
      !prev ||
      prev.saber !== saber ||
      prev.hacer !== hacer ||
      prev.serDecidir !== serDecidir ||
      prev.auto !== auto
    ) {
      cambiosCount += 1;
      if (!sampleCambio) {
        sampleCambio = {
          alumno: row.nombreCompleto,
          antes: prev
            ? { saber: prev.saber, hacer: prev.hacer, serDecidir: prev.serDecidir, auto: prev.auto, notaFinal: prev.notaFinal }
            : null,
          despues: { saber, hacer, serDecidir, auto, notaFinal }
        };
      }
    }

    califMap[key] = {
      id: `CAL-${key}`,
      estudianteId: row.estudianteId,
      cursoId,
      materiaId,
      periodo,
      saber,
      hacer,
      serDecidir,
      auto,
      notaFinal,
      estado
    };
  });

  writeJSON(KEYS.CALIFICACIONES, califMap);

  if (cambiosCount > 0) {
    appendAuditoria({
      actor,
      accion: 'ACTUALIZAR_CALIFICACION',
      entidad: `CalificacionTrimestral (${cursoId} • ${matNombre} • ${periodo})`,
      detalle: `Asentamiento en cuaderno (${cambiosCount} registro(s), ej. ${sampleCambio?.alumno}).`,
      valorAnterior: sampleCambio?.antes || '{}',
      valorNuevo: sampleCambio?.despues || '{}'
    });
  }

  return { ok: true, cambiosCount };
}

// --- 7. Vista Sábana Transversal para Asesor de Curso (14 Asignaturas) ---
export function getSabanaAsesorCurso(cursoId, periodo = 'T2') {
  const cursos = getCursos();
  const docentes = getDocentes({ incluirEliminados: true });
  const materias = getMaterias();
  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);
  const curso = cursos.find(c => c.id === cursoId) || cursos[0];

  const asesores = (curso.asesoresIds || [])
    .map(id => docentes.find(d => d.id === id))
    .filter(Boolean);

  const alumnos = getEstudiantes(curso.id).slice().sort((a, b) =>
    `${a.apellidos} ${a.nombres}`.localeCompare(`${b.apellidos} ${b.nombres}`)
  );

  const filas = alumnos.map((est) => {
    const notasPorMateria = {};
    let suma = 0;
    let reprobadasCount = 0;
    let riesgoCount = 0;

    materias.forEach((mat) => {
      const reg = califMap[`${est.id}__${mat.id}__${periodo}`];
      const nota = reg ? reg.notaFinal : 0;
      notasPorMateria[mat.id] = nota;
      suma += nota;
      if (nota < 51) reprobadasCount += 1;
      if (nota >= 40 && nota <= 50) riesgoCount += 1;
    });

    const promedio = materias.length > 0 ? Number((suma / materias.length).toFixed(1)) : 0;
    return {
      estudiante: est,
      notasPorMateria,
      promedio,
      reprobadasCount,
      riesgoCount
    };
  });

  const uniqueProms = Array.from(new Set(filas.map(f => f.promedio))).sort((a, b) => b - a);
  const filasConPuesto = filas.map(f => ({
    ...f,
    puesto: uniqueProms.indexOf(f.promedio) + 1
  }));

  const promedioCurso = filas.length > 0
    ? Number((filas.reduce((acc, f) => acc + f.promedio, 0) / filas.length).toFixed(1))
    : 0;

  return {
    curso,
    asesores,
    materias,
    filas: filasConPuesto,
    promedioCurso,
    enAlertaCount: filas.filter(f => f.reprobadasCount > 0 || f.riesgoCount > 0).length
  };
}

// --- Apreciaciones Cualitativas de Asesoría ---
export function getApreciacionesMap() {
  return readJSON(KEYS.APRECIACIONES, {});
}

export function getApreciacionEstudiante(estudianteId) {
  const map = getApreciacionesMap();
  return map[estudianteId] || '';
}

export function saveApreciacionEstudiante(estudianteId, texto, actor = null) {
  const map = getApreciacionesMap();
  const prev = map[estudianteId] || '';
  map[estudianteId] = (texto || '').trim();
  writeJSON(KEYS.APRECIACIONES, map);

  appendAuditoria({
    actor,
    accion: 'APRECIACION_ASESORIA',
    entidad: `Estudiante (${estudianteId})`,
    detalle: 'Registro de apreciación cualitativa de asesoría de curso para libreta oficial.',
    valorAnterior: prev || 'Sin apreciación',
    valorNuevo: map[estudianteId] || 'Sin apreciación'
  });
  return map[estudianteId];
}

// --- 8. Libreta Escolar Oficial y Portal Estudiantil Anti-IDOR ---
export function getBoletinEstudiante(estudianteId, { soloPublicados = false } = {}) {
  const estudiantes = getEstudiantes(null, { incluirEliminados: true });
  const est = estudiantes.find(e => e.id === estudianteId) || estudiantes[0];
  if (!est) return null;

  const inst = getInstitucion();
  const cierres = getCierresTrimestre();
  const cursos = getCursos();
  const docentes = getDocentes({ incluirEliminados: true });
  const materias = getMaterias();
  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);

  const curso = cursos.find(c => c.id === est.cursoId);
  const asesores = (curso?.asesoresIds || [])
    .map(id => docentes.find(d => d.id === id))
    .filter(Boolean);

  const detalleMaterias = materias.map((mat) => {
    const regT1 = califMap[`${est.id}__${mat.id}__T1`];
    const regT2 = califMap[`${est.id}__${mat.id}__T2`];
    const regT3 = califMap[`${est.id}__${mat.id}__T3`];

    const t1Visible = !soloPublicados || cierres.T1?.publicado;
    const t2Visible = !soloPublicados || cierres.T2?.publicado;
    const t3Visible = !soloPublicados || cierres.T3?.publicado;

    const n1 = t1Visible && regT1 ? regT1.notaFinal : null;
    const n2 = t2Visible && regT2 ? regT2.notaFinal : null;
    const n3 = t3Visible && regT3 ? regT3.notaFinal : null;

    const visibles = [n1, n2, n3].filter(v => v !== null);
    const promedioAnual = visibles.length > 0
      ? Math.round(visibles.reduce((a, b) => a + b, 0) / visibles.length)
      : null;

    return {
      materiaId: mat.id,
      codigo: mat.codigo,
      nombre: mat.nombre,
      campo: mat.campo,
      t1: n1,
      t2: n2,
      t3: n3,
      promedioAnual,
      condicion: promedioAnual === null ? 'PENDIENTE' : evaluarCondicion(promedioAnual)
    };
  });

  const conPromedio = detalleMaterias.filter(m => m.promedioAnual !== null);
  const promedioGeneral = conPromedio.length > 0
    ? (conPromedio.reduce((a, b) => a + b.promedioAnual, 0) / conPromedio.length).toFixed(1)
    : '—';

  const sabana = getSabanaAsesorCurso(est.cursoId, cierres.T2?.publicado || !soloPublicados ? 'T2' : 'T1');
  const filaPropia = sabana.filas.find(f => f.estudiante.id === est.id);

  return {
    institucion: inst,
    cierres,
    estudiante: est,
    curso,
    asesores,
    materias: detalleMaterias,
    promedioGeneral,
    puestoCurso: filaPropia?.puesto || 1,
    totalCurso: sabana.filas.length,
    aprobadasCount: detalleMaterias.filter(m => m.promedioAnual !== null && m.promedioAnual >= 51).length,
    observadasCount: detalleMaterias.filter(m => m.promedioAnual !== null && m.promedioAnual < 51).length,
    apreciacionAsesor: getApreciacionEstudiante(est.id)
  };
}

// --- 9. Métricas, Gráficos Estadísticos, Cuadro de Honor y Riesgo ---
export function getMetricasInstitucionales(periodo = 'T2', cursoFiltro = 'Todos') {
  const estudiantes = getEstudiantes(cursoFiltro);
  const todosActivos = getEstudiantes('Todos');
  const eliminadosCount = getEstudiantes('Todos', { soloEliminados: true }).length;
  const docentes = getDocentes();
  const materias = getMaterias();
  const cursos = getCursos();
  const califMap = readJSON(KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES_MAP);

  let totalRegistros = 0;
  let aprobadosRegistros = 0;
  let riesgoRegistros = 0;
  let criticosRegistros = 0;
  let sumaGlobal = 0;
  const alertasRiesgo = [];

  const promediosEstudiantes = estudiantes.map((est) => {
    let sumaEst = 0;
    let countEst = 0;
    let reprobadasEst = 0;

    materias.forEach((mat) => {
      const reg = califMap[`${est.id}__${mat.id}__${periodo}`];
      if (!reg) return;
      totalRegistros += 1;
      sumaGlobal += reg.notaFinal;
      sumaEst += reg.notaFinal;
      countEst += 1;

      if (reg.notaFinal >= 51) {
        aprobadosRegistros += 1;
      } else {
        reprobadasEst += 1;
        if (reg.notaFinal >= 40) riesgoRegistros += 1;
        else criticosRegistros += 1;

        alertasRiesgo.push({
          id: `${est.id}-${mat.id}`,
          estudianteId: est.id,
          rude: est.rude,
          nombre: `${est.apellidos}, ${est.nombres}`,
          cursoId: est.cursoId,
          materiaNombre: mat.nombreCorto || mat.nombre,
          nota: reg.notaFinal,
          saber: reg.saber,
          hacer: reg.hacer,
          nivelAlerta: reg.notaFinal >= 40 ? 'Riesgo Temprano (40-50)' : 'Reprobación Crítica (<40)',
          esRiesgoTemprano: reg.notaFinal >= 40 && reg.notaFinal <= 50,
          dimensionBaja: reg.saber <= reg.hacer ? 'Reforzar dimensión Saber (teoría)' : 'Reforzar dimensión Hacer (prácticas)'
        });
      }
    });

    const promedio = countEst > 0 ? Number((sumaEst / countEst).toFixed(1)) : 0;
    return {
      ...est,
      promedio,
      reprobadasEst
    };
  });

  // Datos para Gráfico de Barras por Grado (1° a 6° de Secundaria)
  const rendimientoPorGrado = [1, 2, 3, 4, 5, 6].map((grado) => {
    const alumnosGrado = todosActivos.filter(e => e.cursoId.startsWith(String(grado)));
    let sumG = 0;
    let cntG = 0;
    let aprG = 0;
    alumnosGrado.forEach((al) => {
      materias.forEach((m) => {
        const r = califMap[`${al.id}__${m.id}__${periodo}`];
        if (r) {
          sumG += r.notaFinal;
          cntG += 1;
          if (r.notaFinal >= 51) aprG += 1;
        }
      });
    });
    return {
      grado: `${grado}° Sec.`,
      promedio: cntG > 0 ? Number((sumG / cntG).toFixed(1)) : 0,
      aprobacion: cntG > 0 ? Number(((aprG / cntG) * 100).toFixed(1)) : 0,
      estudiantes: alumnosGrado.length
    };
  });

  // Datos para Gráfico de Evolución Trimestral (T1, T2, T3)
  const evolucionTrimestral = ['T1', 'T2', 'T3'].map((per) => {
    let s = 0;
    let c = 0;
    estudiantes.forEach((al) => {
      materias.forEach((m) => {
        const r = califMap[`${al.id}__${m.id}__${per}`];
        if (r) {
          s += r.notaFinal;
          c += 1;
        }
      });
    });
    return {
      periodo: per,
      promedio: c > 0 ? Number((s / c).toFixed(1)) : 0
    };
  });

  const ordenadosHonor = promediosEstudiantes
    .filter(e => e.reprobadasEst === 0)
    .sort((a, b) => b.promedio - a.promedio);

  const topProms = Array.from(new Set(ordenadosHonor.map(e => e.promedio)));
  const cuadroHonor = ordenadosHonor.slice(0, 8).map((e) => ({
    ...e,
    puesto: topProms.indexOf(e.promedio) + 1
  }));

  alertasRiesgo.sort((a, b) => {
    if (a.cursoId === '4A' && b.cursoId !== '4A') return -1;
    if (b.cursoId === '4A' && a.cursoId !== '4A') return 1;
    return a.nota - b.nota;
  });

  const tasaAprobacion = totalRegistros > 0
    ? Number(((aprobadosRegistros / totalRegistros) * 100).toFixed(1))
    : 100;

  const promedioInstitucional = totalRegistros > 0
    ? Number((sumaGlobal / totalRegistros).toFixed(1))
    : 0;

  return {
    totalEstudiantes: todosActivos.length,
    eliminadosCount,
    estudiantesFiltrados: estudiantes.length,
    totalDocentes: docentes.length,
    totalMaterias: materias.length,
    totalParalelos: cursos.length,
    cursosConDobleAsesor: cursos.filter(c => (c.asesoresIds || []).length === 2).length,
    tasaAprobacion,
    promedioInstitucional,
    distribucionNotas: {
      total: totalRegistros,
      aprobados: aprobadosRegistros,
      riesgo: riesgoRegistros,
      criticos: criticosRegistros
    },
    rendimientoPorGrado,
    evolucionTrimestral,
    cuadroHonor,
    alertasRiesgo: alertasRiesgo.slice(0, 12),
    todasAlertasRiesgo: alertasRiesgo,
    totalAlertasCount: alertasRiesgo.length,
    riesgoTempranoCount: alertasRiesgo.filter(a => a.esRiesgoTemprano).length
  };
}
