import React from 'react';
import {
  Building2,
  Table2,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  ClipboardList,
  Users,
  FileText,
  Clock,
  Target,
  Bot,
  MapPin,
  ExternalLink
} from 'lucide-react';

export default function HeroSection({
  institucion,
  metrics,
  session,
  cierresTrimestre,
  onNavigate,
  onOpenLoginModal,
  onOpenAiAgent,
  onShowToast
}) {
  const closedList = ['T1', 'T2', 'T3'].filter(t => cierresTrimestre?.[t]?.cerrado);

  return (
    <section id="hero" className="showcase-section" style={{ paddingTop: '14px', paddingBottom: '10px' }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        maxWidth: '940px',
        margin: '0 auto',
        gap: '18px'
      }}>
        {/* Escudo Oficial U.E. La Merced Secundaria + Distintivos */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <img
            src="/logo-merced.jpg"
            alt="Escudo Oficial Unidad Educativa La Merced Secundaria"
            style={{
              width: '82px',
              height: '96px',
              objectFit: 'contain',
              background: '#ffffff',
              padding: '4px',
              borderRadius: '10px',
              border: '2px solid var(--wine-500)',
              boxShadow: 'var(--shadow-hard-md), var(--shadow-glow-wine)'
            }}
          />

          <div className="showcase-row" style={{ justifyContent: 'center' }}>
            <span className="stealth-badge badge-wine">
              <Building2 size={12} /> RUE / SIE: {institucion.codigoRue} • TURNO {institucion.turno.toUpperCase()}
            </span>
            <span className="stealth-badge badge-teal">
              <GraduationCap size={12} /> SECUNDARIA HUMANÍSTICA (1° A 6° • PARALELOS A, B, C)
            </span>
            <span className="stealth-badge badge-amber">
              <Clock size={12} /> GESTIÓN {institucion.gestionActiva} • FISCAL GRATUITO
            </span>
          </div>
        </div>

        {/* Título Institucional */}
        <div>
          <div style={{
            fontFamily: 'var(--font-tech)',
            fontSize: '0.88rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--wine-300)',
            fontWeight: 700,
            marginBottom: '4px'
          }}>
            {institucion.nombre}
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.2rem, 4.8vw, 3.6rem)',
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            color: 'var(--text-heading)',
            margin: 0
          }}>
            Sistema <span style={{ color: 'var(--wine-400)' }}>SIGAN-MERCED</span>
          </h1>
        </div>

        {/* Tarjeta Destacada: Objetivo Bien Definido del Sistema */}
        <div style={{
          background: 'rgba(168, 28, 87, 0.1)',
          border: '1.5px solid var(--wine-700)',
          borderRadius: '10px',
          padding: '12px 20px',
          maxWidth: '820px',
          textAlign: 'left',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px'
        }}>
          <Target size={20} color="var(--wine-400)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--text-body)' }}>
            <strong style={{ color: 'var(--wine-200)', fontFamily: 'var(--font-tech)', letterSpacing: '0.04em' }}>
              OBJETIVO DEL SISTEMA:{' '}
            </strong>
            {institucion.objetivoSistema}
          </div>
        </div>

        {/* Cintillo Dinámico de Dirección y Sesión */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '10px 22px',
          background: 'var(--bg-surface)',
          border: '1.5px solid var(--wine-800)',
          borderRadius: '10px',
          padding: '10px 18px',
          fontSize: '0.82rem'
        }}>
          <span>
            <span style={{ color: 'var(--text-muted)' }}>Dirección en Ejercicio: </span>
            <strong style={{ color: 'var(--text-heading)' }}>{institucion.directorActual}</strong>
          </span>
          <span className="hide-mobile" style={{ color: 'var(--wine-700)' }}>|</span>
          <span>
            <span style={{ color: 'var(--text-muted)' }}>Publicados: </span>
            <strong style={{ color: 'var(--teal-400)', fontFamily: 'var(--font-mono)' }}>
              {closedList.length > 0 ? closedList.join(', ') : 'Ninguno'}
            </strong>
          </span>
          <span className="hide-mobile" style={{ color: 'var(--wine-700)' }}>|</span>
          <span>
            <span style={{ color: 'var(--text-muted)' }}>Sesión: </span>
            <strong style={{ color: 'var(--wine-300)', fontFamily: 'var(--font-mono)' }}>
              {session.rol} ({session.nombre})
            </strong>
          </span>
        </div>

        {/* Ubicación Geográfica Exacta en Portada */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: '8px 14px',
          background: 'rgba(16, 185, 129, 0.07)',
          border: '1px solid var(--teal-700)',
          borderRadius: '999px',
          padding: '7px 18px',
          fontSize: '0.8rem',
          color: 'var(--text-body)'
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} color="var(--teal-400)" />
            <strong style={{ color: 'var(--teal-300)' }}>Ubicación Exacta:</strong>
            <span>{institucion.direccion} ({institucion.macrodistrito ? `Macrodistrito ${institucion.macrodistrito}` : 'La Paz'} • {institucion.coordenadasDMS})</span>
          </span>
          <a
            href={institucion.googleMapsUrl || 'https://www.google.com/maps?q=-16.46632,-68.11900'}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              color: 'var(--wine-300)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.73rem',
              fontWeight: 700
            }}
          >
            Ver Mapa GPS <ExternalLink size={12} />
          </a>
        </div>

        {/* Botones de Acción */}
        <div className="showcase-row" style={{ justifyContent: 'center' }}>
          {session.rol === 'DIRECTOR' && (
            <>
              <button
                type="button"
                className="btn-stealth btn-primary"
                onClick={() => {
                  onNavigate('/institucion');
                  onShowToast('Abriendo configuración institucional y cierres trimestrales...');
                }}
              >
                <Building2 size={16} /> Institución y Cierres
              </button>
              <button
                type="button"
                className="btn-stealth btn-outline"
                onClick={() => onNavigate('/cuaderno')}
              >
                <Table2 size={16} /> Cuaderno Pedagógico <ArrowRight size={15} />
              </button>
            </>
          )}

          {session.rol === 'SECRETARIA' && (
            <>
              <button
                type="button"
                className="btn-stealth btn-primary"
                onClick={() => onNavigate('/estudiantes')}
              >
                <Users size={16} /> Padrón RUDE (CRUD)
              </button>
              <button
                type="button"
                className="btn-stealth btn-outline"
                onClick={() => onNavigate('/libreta')}
              >
                <FileText size={16} /> Emitir Libreta PDF
              </button>
            </>
          )}

          {session.rol === 'DOCENTE' && (
            <button
              type="button"
              className="btn-stealth btn-primary"
              onClick={() => onNavigate('/cuaderno')}
            >
              <Table2 size={16} /> Abrir Mi Cuaderno Pedagógico <ArrowRight size={15} />
            </button>
          )}

          {session.rol === 'ASESOR' && (
            <button
              type="button"
              className="btn-stealth btn-primary"
              onClick={() => onNavigate('/asesoria')}
            >
              <ClipboardList size={16} /> Sábana de Tutoría (14 Materias)
            </button>
          )}

          <button
            type="button"
            className="btn-stealth btn-teal"
            onClick={onOpenAiAgent}
          >
            <Bot size={16} /> Agente Inteligente IA
          </button>

          <button
            type="button"
            className="btn-stealth btn-ghost"
            onClick={onOpenLoginModal}
          >
            <ShieldCheck size={16} /> Seguridad / Roles
          </button>
        </div>

        {/* Telemetría Resumen */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '16px',
          marginTop: '6px',
          paddingTop: '16px',
          borderTop: '1px solid var(--wine-900)',
          width: '100%',
          maxWidth: '800px'
        }}>
          <div>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              CURSOS SECUNDARIA
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--wine-300)' }}>
              {metrics.totalParalelos} <small style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>1°A–6°C</small>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              MALLA LEY 070
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--amber-400)' }}>
              {metrics.totalMaterias} <small style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Materias</small>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              PADRÓN RUDE ACTIVO
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--teal-400)' }}>
              {metrics.totalEstudiantes} <small style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Alumnos</small>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              APROBACIÓN GLOBAL
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              {metrics.tasaAprobacion}%
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
