import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  GraduationCap,
  Table2,
  BarChart3,
  FileText,
  Sparkles,
  ShieldCheck,
  ClipboardList,
  Lock,
  UserCheck,
  KeyRound,
  LogOut,
  Bot,
  Sun,
  Moon,
  Menu,
  X
} from 'lucide-react';

export function getNavItemsForRole(rol) {
  switch (rol) {
    case 'DIRECTOR':
      return [
        { id: 'hero', path: '/', label: 'Inicio', icon: Sparkles },
        { id: 'institucion', path: '/institucion', label: 'Institución', icon: Building2 },
        { id: 'estudiantes', path: '/estudiantes', label: 'Padrón RUDE', icon: Users },
        { id: 'docentes', path: '/docentes', label: 'Docentes', icon: GraduationCap },
        { id: 'matriz', path: '/cuaderno', label: 'Cuaderno', icon: Table2 },
        { id: 'metricas', path: '/estadisticas', label: 'Estadísticas', icon: BarChart3 },
        { id: 'boletin', path: '/libreta', label: 'Libreta PDF', icon: FileText },
        { id: 'auditoria', path: '/auditoria', label: 'Accesos & Logs', icon: ShieldCheck }
      ];
    case 'SECRETARIA':
      return [
        { id: 'hero', path: '/', label: 'Inicio', icon: Sparkles },
        { id: 'estudiantes', path: '/estudiantes', label: 'Padrón RUDE (CRUD)', icon: Users },
        { id: 'metricas', path: '/estadisticas', label: 'Estadísticas & Honor', icon: BarChart3 },
        { id: 'boletin', path: '/libreta', label: 'Libreta PDF', icon: FileText }
      ];
    case 'DOCENTE':
      return [
        { id: 'hero', path: '/', label: 'Inicio', icon: Sparkles },
        { id: 'matriz', path: '/cuaderno', label: 'Mi Cuaderno Pedagógico', icon: Table2 }
      ];
    case 'ASESOR':
      return [
        { id: 'hero', path: '/', label: 'Inicio', icon: Sparkles },
        { id: 'asesor', path: '/asesoria', label: 'Tutoría (14 Mat.)', icon: ClipboardList },
        { id: 'matriz', path: '/cuaderno', label: 'Mi Carga Docente', icon: Table2 },
        { id: 'boletin', path: '/libreta', label: 'Libreta PDF', icon: FileText }
      ];
    case 'ESTUDIANTE':
      return [
        { id: 'mi-boletin', path: '/mi-boletin', label: 'Mi Boletín Estudiantil', icon: UserCheck }
      ];
    default:
      return [{ id: 'hero', path: '/', label: 'Inicio', icon: Sparkles }];
  }
}

export function getDefaultPathForRole(rol) {
  switch (rol) {
    case 'ESTUDIANTE':
      return '/mi-boletin';
    case 'ASESOR':
      return '/asesoria';
    case 'DOCENTE':
      return '/cuaderno';
    default:
      return '/';
  }
}

export default function StealthNav({
  activeTrimestre,
  setActiveTrimestre,
  cierresTrimestre,
  session,
  theme,
  onToggleTheme,
  backendOnline,
  onOpenLoginModal,
  onLogout,
  onToggleAiAgent
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = getNavItemsForRole(session?.rol);

  const handleNavClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const roleBadgeClass =
    session?.rol === 'DIRECTOR'
      ? 'badge-wine'
      : session?.rol === 'ASESOR'
      ? 'badge-amber'
      : session?.rol === 'ESTUDIANTE'
      ? 'badge-teal'
      : 'badge-wine';

  return (
    <>
      <nav className="stealth-nav">
        {/* Marca Institucional */}
        <div
          className="nav-brand"
          onClick={() => handleNavClick(session?.rol === 'ESTUDIANTE' ? '/mi-boletin' : '/')}
          style={{ cursor: 'pointer' }}
        >
          <img
            src="/logo-merced.jpg"
            alt="Escudo U.E. La Merced Secundaria"
            className="nav-brand-logo"
          />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
            <span className="nav-brand-title">
              SIGAN-<span style={{ color: 'var(--wine-400)', fontFamily: 'var(--font-display)' }}>MERCED</span>
            </span>
            <span className="nav-brand-subtitle">
              U.E. LA MERCED B • {backendOnline ? 'API NESTJS' : 'MODO LOCAL'}
            </span>
          </div>
        </div>

        {/* Menú Principal con Rutas Reales */}
        <ul className="nav-links" style={{ gap: '0.2rem' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`nav-link-btn ${isActive ? 'is-active' : ''}`}
                  style={{ padding: '6px 8px', fontSize: '0.73rem' }}
                  onClick={() => handleNavClick(item.path)}
                >
                  <Icon size={13} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Acciones Derecha */}
        <div className="nav-actions" style={{ gap: '7px' }}>
          {session?.rol !== 'ESTUDIANTE' && (
            <div className="nav-trimester-toggle hide-mobile" title="Trimestre Activo">
              {['T1', 'T2', 'T3'].map((t) => {
                const isClosed = cierresTrimestre?.[t]?.cerrado;
                return (
                  <button
                    type="button"
                    key={t}
                    className={`nav-trimester-btn ${activeTrimestre === t ? 'is-active' : ''}`}
                    onClick={() => setActiveTrimestre(t)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '4px 7px' }}
                  >
                    {isClosed && <Lock size={9} />}
                    {t}
                  </button>
                );
              })}
            </div>
          )}

          {/* Toggle Tema Claro / Oscuro */}
          <button
            type="button"
            className="btn-stealth btn-ghost btn-icon btn-sm"
            style={{ width: '32px', height: '32px' }}
            onClick={onToggleTheme}
            title={theme === 'light' ? 'Cambiar a Modo Oscuro Vino' : 'Cambiar a Tema Claro (Proyector)'}
            aria-label="Cambiar tema visual"
          >
            {theme === 'light' ? <Moon size={15} color="var(--wine-600)" /> : <Sun size={15} color="var(--amber-400)" />}
          </button>

          {/* Botón Agente Inteligente */}
          <button
            type="button"
            className="btn-stealth btn-teal btn-sm hide-xs"
            style={{ padding: '5px 9px', fontSize: '0.72rem' }}
            onClick={onToggleAiAgent}
            title="Abrir Agente Inteligente Pedagógico"
          >
            <Bot size={14} /> <span className="hide-mobile">IA</span>
          </button>

          {/* Rol / Cambio de Usuario */}
          <button
            type="button"
            className="role-trigger-btn"
            onClick={onOpenLoginModal}
            title="Autenticación, Registro y Cambio de Rol"
          >
            <KeyRound size={13} color="var(--wine-300)" />
            <span className={`stealth-badge ${roleBadgeClass}`} style={{ padding: '2px 5px', fontSize: '0.62rem' }}>
              {session?.rol}
            </span>
          </button>

          {/* Cerrar Sesión */}
          <button
            type="button"
            className="btn-stealth btn-ghost btn-icon btn-sm hide-xs"
            style={{ width: '32px', height: '32px', color: 'var(--rose-400)' }}
            onClick={onLogout}
            title="Cerrar Sesión (Registra SALIDA)"
          >
            <LogOut size={15} />
          </button>

          <button
            type="button"
            className="nav-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Alternar menú móvil"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Menú Móvil */}
      {mobileMenuOpen && (
        <div className="nav-mobile-menu">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingBottom: '8px', borderBottom: '1px solid var(--wine-850)' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--wine-300)', fontFamily: 'var(--font-mono)' }}>
              {session?.rol}: {session?.nombre} • {backendOnline ? 'API NESTJS' : 'MODO LOCAL'}
            </span>
            {session?.rol !== 'ESTUDIANTE' && (
              <div className="nav-trimester-toggle">
                {['T1', 'T2', 'T3'].map((t) => (
                  <button
                    type="button"
                    key={t}
                    className={`nav-trimester-btn ${activeTrimestre === t ? 'is-active' : ''}`}
                    onClick={() => setActiveTrimestre(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
            return (
              <button
                type="button"
                key={item.id}
                className={`nav-link-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.path)}
                style={{ width: '100%', justifyContent: 'flex-start', padding: '10px 14px' }}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--wine-850)' }}>
            <button
              type="button"
              className="btn-stealth btn-teal btn-sm"
              style={{ flex: '1 1 130px' }}
              onClick={() => {
                setMobileMenuOpen(false);
                onToggleAiAgent();
              }}
            >
              <Bot size={15} /> Agente MERCED-IA
            </button>
            <button
              type="button"
              className="btn-stealth btn-outline btn-sm"
              style={{ flex: '1 1 130px' }}
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLoginModal();
              }}
            >
              <KeyRound size={15} /> Cambiar Rol / Acceso
            </button>
            <button
              type="button"
              className="btn-stealth btn-ghost btn-sm"
              style={{ flex: '1 1 130px', color: 'var(--rose-400)', borderColor: 'var(--rose-700)' }}
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
            >
              <LogOut size={15} /> Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </>
  );
}
