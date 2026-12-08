import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ShieldCheck,
  KeyRound,
  UserPlus,
  HelpCircle,
  GraduationCap,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  LogIn,
  Lock,
  AlertTriangle,
  Mail,
  Sun,
  Moon
} from 'lucide-react';
import Modal from './Modal';
import ConfirmModal from './ConfirmModal';
import { ROLE_PROFILES } from '../../data/seedData';
import {
  loginInstitucional,
  loginEstudianteRude,
  switchRoleDemo,
  getEstudiantes,
  evaluatePasswordStrength,
  registrarNuevoUsuario,
  getLockoutState,
  solicitarCodigoRecuperacion,
  confirmarRecuperacionConOtp,
  LOCKOUT_MAX_ATTEMPTS
} from '../../services/storageService';

function generateCaptchaCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export default function LoginModal({
  isOpen,
  onClose,
  isStandaloneScreen = false,
  currentSession,
  institucion,
  onSessionChange,
  onResetDemo,
  theme = 'dark',
  onToggleTheme,
  onShowToast
}) {
  const [activeTab, setActiveTab] = useState(isStandaloneScreen ? 'personal' : 'personal');
  // Login Personal
  const [identificador, setIdentificador] = useState('direccion@lamercedb.edu.bo');
  const [password, setPassword] = useState('Merced#2026');
  const [captchaCode, setCaptchaCode] = useState(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');

  // Login Estudiante RUDE
  const [rude, setRude] = useState('807301662026042');
  const [fechaNac, setFechaNac] = useState('2010-08-22');

  // Registro de Nuevo Usuario con Fortaleza (Débil, Intermedio, Fuerte) + Bcrypt
  const [regForm, setRegForm] = useState({
    nombre: '',
    correo: '',
    ci: '',
    rol: 'DOCENTE',
    password: '',
    confirmPassword: ''
  });

  // Recuperación de Contraseña (OTP)
  const [recStep, setRecStep] = useState(1);
  const [recIdentifier, setRecIdentifier] = useState('p.vargas@lamercedb.edu.bo');
  const [recOtpPreview, setRecOtpPreview] = useState(null);
  const [recOtpInput, setRecOtpInput] = useState('');
  const [recNewPassword, setRecNewPassword] = useState('');

  // Demo rápida
  const [selectedEstDemo, setSelectedEstDemo] = useState('EST-4A-02');

  // Lockout & Mensajes
  const [lockState, setLockState] = useState(() => getLockoutState());
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const canvasRef = useRef(null);

  const refreshCaptcha = useCallback(() => {
    const code = generateCaptchaCode();
    setCaptchaCode(code);
    setCaptchaInput('');
  }, []);

  // Dibujar CAPTCHA propio en Canvas HTML5
  useEffect(() => {
    if (!isOpen && !isStandaloneScreen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#12070D';
    ctx.fillRect(0, 0, w, h);

    // Trama de líneas anti-automatización
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(230, 78, 140, 0.38)' : 'rgba(52, 211, 153, 0.28)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.stroke();
    }

    // Caracteres con rotación ligera
    ctx.font = 'bold 23px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < captchaCode.length; i++) {
      ctx.save();
      const x = 22 + i * 26;
      const y = h / 2 + ((i % 2 === 0 ? -1 : 1) * 2);
      const angle = ((i % 3) - 1) * 0.14;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = i % 2 === 0 ? '#FFF1F5' : '#6EE7B7';
      ctx.fillText(captchaCode[i], 0, 0);
      ctx.restore();
    }
  }, [captchaCode, activeTab, isOpen, isStandaloneScreen]);

  // Temporizador reactivo de bloqueo tras 3 intentos fallidos
  useEffect(() => {
    if (!isOpen && !isStandaloneScreen) return;
    const timer = setInterval(() => {
      setLockState(getLockoutState());
    }, 500);
    return () => clearInterval(timer);
  }, [isOpen, isStandaloneScreen]);

  if (!isOpen && !isStandaloneScreen) return null;

  const alumnosDemo = getEstudiantes('4A').slice(0, 6);
  const regStrength = evaluatePasswordStrength(regForm.password);
  const recStrength = evaluatePasswordStrength(recNewPassword);

  const clearFeedback = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const validateCaptchaInput = () => {
    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setErrorMsg('Código CAPTCHA incorrecto. Verifica los 5 caracteres de la imagen.');
      refreshCaptcha();
      return false;
    }
    return true;
  };

  const handlePersonalSubmit = (e) => {
    e.preventDefault();
    clearFeedback();
    if (lockState.isLocked) return;
    if (!validateCaptchaInput()) return;

    const res = loginInstitucional(identificador, password);
    setLockState(getLockoutState());
    if (!res.ok) {
      setErrorMsg(res.error);
      refreshCaptcha();
      return;
    }
    onSessionChange(res.session);
    if (onClose) onClose();
  };

  const handleEstudianteSubmit = (e) => {
    e.preventDefault();
    clearFeedback();
    if (lockState.isLocked) return;
    if (!validateCaptchaInput()) return;

    const res = loginEstudianteRude(rude, fechaNac);
    setLockState(getLockoutState());
    if (!res.ok) {
      setErrorMsg(res.error);
      refreshCaptcha();
      return;
    }
    onSessionChange(res.session);
    if (onClose) onClose();
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    clearFeedback();
    if (regForm.password !== regForm.confirmPassword) {
      setErrorMsg('La confirmación de contraseña no coincide.');
      return;
    }
    const res = registrarNuevoUsuario(regForm, currentSession);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setSuccessMsg(
      `Usuario ${res.usuario.correo} creado con éxito. Contraseña clasificada como ${res.usuario.fortalezaClave.toUpperCase()} y guardada encriptada con Bcrypt.`
    );
    setIdentificador(res.usuario.correo);
    setPassword(regForm.password);
    setRegForm({ nombre: '', correo: '', ci: '', rol: 'DOCENTE', password: '', confirmPassword: '' });
    if (onShowToast) onShowToast('Nuevo usuario registrado con hash Bcrypt.');
  };

  const handleRequestOtp = (e) => {
    e.preventDefault();
    clearFeedback();
    const res = solicitarCodigoRecuperacion(recIdentifier);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setRecOtpPreview(res);
    setRecStep(2);
    setSuccessMsg(`Código temporal enviado a ${res.correoDestino} (válido por ${res.vigenciaMinutos} min).`);
  };

  const handleConfirmRecovery = (e) => {
    e.preventDefault();
    clearFeedback();
    const res = confirmarRecuperacionConOtp(recOtpInput, recNewPassword);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setIdentificador(res.correo);
    setPassword(recNewPassword);
    setRecStep(1);
    setRecOtpPreview(null);
    setRecOtpInput('');
    setRecNewPassword('');
    setActiveTab('personal');
    refreshCaptcha();
    setSuccessMsg('¡Contraseña restablecida y encriptada con Bcrypt! Ya puedes iniciar sesión.');
  };

  const handleQuickSwitch = (rol) => {
    clearFeedback();
    const next = switchRoleDemo(rol, rol === 'ESTUDIANTE' ? selectedEstDemo : null);
    onSessionChange(next);
    if (onClose) onClose();
  };

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Pestañas de Seguridad */}
      <div className="stealth-tabs" style={{ width: '100%' }}>
        <button
          type="button"
          className={`stealth-tab-btn ${activeTab === 'personal' ? 'is-active' : ''}`}
          onClick={() => { setActiveTab('personal'); clearFeedback(); refreshCaptcha(); }}
        >
          <KeyRound size={13} /> Login + CAPTCHA
        </button>
        <button
          type="button"
          className={`stealth-tab-btn ${activeTab === 'estudiante' ? 'is-active' : ''}`}
          onClick={() => { setActiveTab('estudiante'); clearFeedback(); refreshCaptcha(); }}
        >
          <GraduationCap size={13} /> Portal RUDE
        </button>
        <button
          type="button"
          className={`stealth-tab-btn ${activeTab === 'registro' ? 'is-active' : ''}`}
          onClick={() => { setActiveTab('registro'); clearFeedback(); }}
        >
          <UserPlus size={13} /> Registrar Usuario
        </button>
        <button
          type="button"
          className={`stealth-tab-btn ${activeTab === 'recuperar' ? 'is-active' : ''}`}
          onClick={() => { setActiveTab('recuperar'); clearFeedback(); }}
        >
          <HelpCircle size={13} /> Olvidé mi Clave
        </button>
        <button
          type="button"
          className={`stealth-tab-btn ${activeTab === 'demo' ? 'is-active' : ''}`}
          onClick={() => { setActiveTab('demo'); clearFeedback(); }}
        >
          <ShieldCheck size={13} /> Demo 5 Roles
        </button>
      </div>

      {/* Alerta de Bloqueo Temporal tras 3 Intentos Fallidos */}
      {lockState.isLocked && (activeTab === 'personal' || activeTab === 'estudiante') && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.16)',
          border: '2px solid var(--rose-500)',
          borderRadius: '10px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={22} color="var(--rose-400)" />
            <div>
              <strong style={{ color: 'var(--rose-400)', display: 'block', fontSize: '0.92rem' }}>
                SISTEMA BLOQUEADO TEMPORALMENTE (3 INTENTOS FALLIDOS)
              </strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-body)' }}>
                Se superó el límite de {LOCKOUT_MAX_ATTEMPTS} intentos de autenticación. El acceso se rehabilitará automáticamente al finalizar el contador.
              </span>
            </div>
          </div>
          <span className="grade-pill failed" style={{ fontSize: '1.1rem', padding: '6px 14px' }}>
            {lockState.remainingSeconds}s
          </span>
        </div>
      )}

      {errorMsg && !lockState.isLocked && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.14)',
          border: '1px solid var(--rose-500)',
          borderRadius: '8px',
          padding: '10px 14px',
          color: 'var(--rose-400)',
          fontSize: '0.83rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertTriangle size={15} />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.14)',
          border: '1px solid var(--teal-500)',
          borderRadius: '8px',
          padding: '10px 14px',
          color: 'var(--teal-300)',
          fontSize: '0.83rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <CheckCircle2 size={15} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 1. LOGIN PERSONAL CON CAPTCHA Y LÍMITE DE 3 INTENTOS */}
      {activeTab === 'personal' && (
        <form onSubmit={handlePersonalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.77rem', color: 'var(--text-muted)' }}>
            <span>Autenticación con verificación de hash <strong>Bcrypt</strong></span>
            <span className="stealth-badge badge-wine">
              Intentos fallidos: {lockState.failedCount || 0} / {LOCKOUT_MAX_ATTEMPTS}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Correo Institucional o CI</label>
              <input
                type="text"
                className="stealth-input"
                disabled={lockState.isLocked}
                value={identificador}
                onChange={(e) => setIdentificador(e.target.value)}
                placeholder="direccion@lamercedb.edu.bo"
                required
              />
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label" style={{ justifyContent: 'space-between' }}>
                <span>Contraseña</span>
                <button
                  type="button"
                  onClick={() => { setActiveTab('recuperar'); clearFeedback(); }}
                  style={{ background: 'none', border: 'none', color: 'var(--wine-300)', cursor: 'pointer', fontSize: '0.72rem', textTransform: 'none' }}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </label>
              <input
                type="password"
                className="stealth-input"
                disabled={lockState.isLocked}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Merced#2026"
                required
              />
            </div>
          </div>

          {/* Bloque CAPTCHA Visual */}
          <div style={{
            background: 'var(--bg-nested)',
            border: '1.5px solid var(--wine-800)',
            borderRadius: '8px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            <canvas
              ref={canvasRef}
              width={160}
              height={46}
              style={{ borderRadius: '6px', border: '1px solid var(--wine-600)' }}
            />
            <button
              type="button"
              className="btn-stealth btn-ghost btn-icon btn-sm"
              onClick={refreshCaptcha}
              title="Generar nuevo CAPTCHA"
            >
              <RefreshCw size={15} />
            </button>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <input
                type="text"
                className="stealth-input"
                disabled={lockState.isLocked}
                maxLength={5}
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                placeholder="Escribe los 5 caracteres CAPTCHA"
                required
              />
            </div>
          </div>

          {/* Cuentas precargadas para demostración */}
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
            <span>Cuentas demo (Clave <code>Merced#2026</code>):</span>
            {[
              { label: 'Director', email: 'direccion@lamercedb.edu.bo' },
              { label: 'Secretaría', email: 'secretaria@lamercedb.edu.bo' },
              { label: 'Docente', email: 'p.vargas@lamercedb.edu.bo' },
              { label: 'Asesor 4°A', email: 'j.paredes@lamercedb.edu.bo' }
            ].map((item) => (
              <button
                key={item.email}
                type="button"
                className="btn-stealth btn-ghost btn-sm"
                style={{ padding: '2px 8px', fontSize: '0.68rem' }}
                onClick={() => { setIdentificador(item.email); setPassword('Merced#2026'); }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={lockState.isLocked}
            className="btn-stealth btn-primary"
            style={{ opacity: lockState.isLocked ? 0.5 : 1 }}
          >
            <LogIn size={16} /> Ingresar al Sistema
          </button>
        </form>
      )}

      {/* 2. LOGIN PORTAL ESTUDIANTIL RUDE + CAPTCHA */}
      {activeTab === 'estudiante' && (
        <form onSubmit={handleEstudianteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Código RUDE Oficial</label>
              <input
                type="text"
                className="stealth-input"
                disabled={lockState.isLocked}
                value={rude}
                onChange={(e) => setRude(e.target.value)}
                required
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Fecha de Nacimiento</label>
              <input
                type="date"
                className="stealth-input"
                disabled={lockState.isLocked}
                value={fechaNac}
                onChange={(e) => setFechaNac(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{
            background: 'var(--bg-nested)',
            border: '1.5px solid var(--wine-800)',
            borderRadius: '8px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            <canvas
              ref={canvasRef}
              width={160}
              height={46}
              style={{ borderRadius: '6px', border: '1px solid var(--wine-600)' }}
            />
            <button type="button" className="btn-stealth btn-ghost btn-icon btn-sm" onClick={refreshCaptcha}>
              <RefreshCw size={15} />
            </button>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <input
                type="text"
                className="stealth-input"
                disabled={lockState.isLocked}
                maxLength={5}
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                placeholder="Escribe el CAPTCHA"
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ejemplo RUDE:</span>
            <button
              type="button"
              className="btn-stealth btn-ghost btn-sm"
              style={{ padding: '3px 8px', fontSize: '0.68rem' }}
              onClick={() => { setRude('807301662026042'); setFechaNac('2010-08-22'); }}
            >
              Erika Condori (4°A • 98 pts)
            </button>
            <button
              type="button"
              className="btn-stealth btn-ghost btn-sm"
              style={{ padding: '3px 8px', fontSize: '0.68rem' }}
              onClick={() => { setRude('807301662026045'); setFechaNac('2010-11-30'); }}
            >
              Rodrigo Huanca (4°A • Riesgo)
            </button>
          </div>

          <button type="submit" disabled={lockState.isLocked} className="btn-stealth btn-teal">
            <GraduationCap size={16} /> Consultar Mi Boletín
          </button>
        </form>
      )}

      {/* 3. REGISTRO DE NUEVO USUARIO CON VALIDADOR DÉBIL / INTERMEDIO / FUERTE Y BCRYPT */}
      {activeTab === 'registro' && (
        <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Clasifica la contraseña en tiempo real como <strong>Débil</strong>, <strong>Intermedio</strong> o <strong>Fuerte</strong> y almacena únicamente el hash encriptado con <strong>Bcrypt (10 salt rounds)</strong>.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Nombre Completo</label>
              <input
                type="text"
                className="stealth-input"
                placeholder="Prof. Luis Fernando Quispe"
                value={regForm.nombre}
                onChange={(e) => setRegForm({ ...regForm, nombre: e.target.value })}
                required
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Correo Institucional</label>
              <input
                type="email"
                className="stealth-input"
                placeholder="l.quispe@lamercedb.edu.bo"
                value={regForm.correo}
                onChange={(e) => setRegForm({ ...regForm, correo: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Cédula de Identidad (CI)</label>
              <input
                type="text"
                className="stealth-input"
                placeholder="6841920-LP"
                value={regForm.ci}
                onChange={(e) => setRegForm({ ...regForm, ci: e.target.value })}
                required
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Rol Asignado (RBAC)</label>
              <select
                className="stealth-select"
                value={regForm.rol}
                onChange={(e) => setRegForm({ ...regForm, rol: e.target.value })}
              >
                <option value="DOCENTE">DOCENTE</option>
                <option value="ASESOR">ASESOR DE CURSO</option>
                <option value="SECRETARIA">SECRETARIA</option>
                <option value="DIRECTOR">DIRECTOR</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Contraseña</label>
              <input
                type="password"
                className="stealth-input"
                placeholder="Ej. Merced#2026"
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                required
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Confirmar Contraseña</label>
              <input
                type="password"
                className="stealth-input"
                placeholder="Repite la contraseña"
                value={regForm.confirmPassword}
                onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Medidor Visual de Fortaleza: Débil / Intermedio / Fuerte */}
          <div style={{
            background: 'var(--bg-nested)',
            border: '1px solid var(--wine-850)',
            borderRadius: '8px',
            padding: '10px 14px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.76rem', fontFamily: 'var(--font-tech)', color: 'var(--text-muted)' }}>
                NIVEL DE FORTALEZA DE CONTRASEÑA:
              </span>
              <span className={`stealth-badge ${regStrength.badgeClass}`}>
                {regStrength.nivel.toUpperCase()}
              </span>
            </div>
            <div className="metric-progress" style={{ margin: '6px 0' }}>
              <div
                style={{
                  height: '100%',
                  width: `${regStrength.porcentaje}%`,
                  background: regStrength.color,
                  transition: 'width 0.25s ease'
                }}
              />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {regStrength.detalle}
            </div>
          </div>

          <button type="submit" className="btn-stealth btn-primary">
            <UserPlus size={16} /> Registrar y Encriptar con Bcrypt
          </button>
        </form>
      )}

      {/* 4. RECUPERACIÓN DE CONTRASEÑA OLVIDADA (FLUJO OTP TEMPORAL) */}
      {activeTab === 'recuperar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ fontSize: '0.81rem', color: 'var(--text-muted)' }}>
            <strong>Gestión de olvido de contraseña:</strong> Se verifica la identidad institucional, se emite un <strong>código OTP temporal de un solo uso (15 min)</strong> al correo registrado y se regenera el hash <strong>Bcrypt</strong>.
          </p>

          {recStep === 1 ? (
            <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="stealth-form-group">
                <label className="stealth-label">Correo Institucional o CI Registrado</label>
                <input
                  type="text"
                  className="stealth-input"
                  value={recIdentifier}
                  onChange={(e) => setRecIdentifier(e.target.value)}
                  placeholder="p.vargas@lamercedb.edu.bo"
                  required
                />
              </div>
              <button type="submit" className="btn-stealth btn-primary">
                <Mail size={16} /> Enviar Código OTP de Recuperación
              </button>
            </form>
          ) : (
            <form onSubmit={handleConfirmRecovery} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recOtpPreview && (
                <div style={{
                  background: 'rgba(245, 158, 11, 0.12)',
                  border: '1px dashed var(--amber-500)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  fontSize: '0.8rem'
                }}>
                  <strong style={{ color: 'var(--amber-400)' }}>Bandeja Institucional (Vista Demo Local):</strong>{' '}
                  Código OTP enviado a <code>{recOtpPreview.correoDestino}</code>:{' '}
                  <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--text-heading)' }}>
                    {recOtpPreview.otpSimulado}
                  </strong>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <div className="stealth-form-group">
                  <label className="stealth-label">Código OTP (6 díg.)</label>
                  <input
                    type="text"
                    className="stealth-input"
                    maxLength={6}
                    value={recOtpInput}
                    onChange={(e) => setRecOtpInput(e.target.value)}
                    placeholder="123456"
                    required
                  />
                </div>
                <div className="stealth-form-group">
                  <label className="stealth-label">Nueva Contraseña ({recStrength.nivel})</label>
                  <input
                    type="password"
                    className="stealth-input"
                    value={recNewPassword}
                    onChange={(e) => setRecNewPassword(e.target.value)}
                    placeholder="Mínimo nivel Intermedio o Fuerte"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between' }}>
                <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={() => setRecStep(1)}>
                  Volver al Paso 1
                </button>
                <button type="submit" className="btn-stealth btn-teal btn-sm">
                  Restablecer y Encriptar Contraseña
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 5. CAMBIO RÁPIDO 1-CLIC PARA EXPOSICIÓN */}
      {activeTab === 'demo' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
          {ROLE_PROFILES.map((perfil) => {
            const isCurrent = currentSession?.rol === perfil.rol;
            const displayNombre = perfil.rol === 'DIRECTOR' ? institucion?.directorActual : perfil.nombre;

            return (
              <div
                key={perfil.rol}
                style={{
                  background: isCurrent ? 'rgba(168, 28, 87, 0.16)' : 'var(--bg-nested)',
                  border: isCurrent ? '2px solid var(--wine-500)' : '1px solid var(--wine-850)',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={`stealth-badge ${perfil.rol === 'ESTUDIANTE' ? 'badge-teal' : perfil.rol === 'ASESOR' ? 'badge-amber' : 'badge-wine'}`}>
                      {perfil.rol}
                    </span>
                    <strong style={{ color: 'var(--text-heading)', fontSize: '0.88rem' }}>
                      {perfil.rol === 'ESTUDIANTE' ? 'Portal Estudiantil RUDE' : displayNombre}
                    </strong>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {perfil.detalle}
                  </div>
                  {perfil.rol === 'ESTUDIANTE' && (
                    <select
                      className="stealth-select"
                      style={{ marginTop: '6px', width: 'auto', padding: '4px 8px', fontSize: '0.74rem' }}
                      value={selectedEstDemo}
                      onChange={(e) => setSelectedEstDemo(e.target.value)}
                    >
                      {alumnosDemo.map((al) => (
                        <option key={al.id} value={al.id}>
                          {al.apellidos}, {al.nombres} ({al.cursoId} • {al.rude})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <button
                  type="button"
                  className={`btn-stealth btn-sm ${isCurrent ? 'btn-teal' : 'btn-primary'}`}
                  onClick={() => handleQuickSwitch(perfil.rol)}
                >
                  {isCurrent ? 'Activo' : `Usar ${perfil.rol}`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // Modo pantalla completa cuando el usuario cerró sesión
  if (isStandaloneScreen) {
    return (
      <div className="showcase-container login-standalone-wrap">
        <div className="card-stealth card-featured login-standalone-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', borderBottom: '2px solid var(--wine-850)', paddingBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <img
                src="/logo-merced.jpg"
                alt="Escudo U.E. La Merced Secundaria"
                style={{ width: '56px', height: '66px', objectFit: 'contain', background: '#fff', padding: '2px', borderRadius: '6px', border: '2px solid var(--wine-500)' }}
              />
              <div>
                <span className="stealth-badge badge-wine" style={{ marginBottom: '4px' }}>
                  RUE / SIE: {institucion?.codigoRue} • TURNO TARDE
                </span>
                <h2 style={{ fontSize: '1.55rem', color: 'var(--text-heading)' }}>
                  SIGAN-MERCED — Acceso Institucional
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {institucion?.nombre} • Autenticación segura con CAPTCHA, Bcrypt y control de sesiones
                </p>
              </div>
            </div>

            {onToggleTheme && (
              <button
                type="button"
                className="btn-stealth btn-ghost btn-sm"
                onClick={onToggleTheme}
                title="Alternar Tema Claro / Oscuro"
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                {theme === 'light' ? 'Oscuro' : 'Tema Claro'}
              </button>
            )}
          </div>
          {content}
        </div>
      </div>
    );
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        maxWidth="780px"
        title="Seguridad, Autenticación, Registro y Roles (RBAC)"
        subtitle={`${institucion?.nombre} • RUE ${institucion?.codigoRue} • Encriptación Bcrypt + CAPTCHA`}
        footer={(
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              className="btn-stealth btn-ghost btn-sm"
              onClick={() => setConfirmResetOpen(true)}
            >
              <RotateCcw size={13} /> Restaurar Datos Demo
            </button>
            <button type="button" className="btn-stealth btn-outline btn-sm" onClick={onClose}>
              Cerrar
            </button>
          </div>
        )}
      >
        {content}
      </Modal>

      <ConfirmModal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        variant="warning"
        title="Restaurar Datos de Demostración"
        message="¿Deseas restablecer toda la base local de SIGAN-MERCED a su estado inicial?"
        detail="Se restaurarán los 18 paralelos, 14 asignaturas, calificaciones iniciales y usuarios Bcrypt por defecto."
        confirmLabel="Sí, Restaurar Todo"
        onConfirm={() => {
          onResetDemo();
          if (onClose) onClose();
        }}
      />
    </>
  );
}
