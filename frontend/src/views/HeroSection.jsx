import React from 'react';
import { 
  Zap, 
  Box, 
  Sliders, 
  Table2, 
  GraduationCap, 
  ArrowRight
} from 'lucide-react';

export default function HeroSection({
  colegioInfo,
  metrics,
  onNavigate,
  onShowToast
}) {
  return (
    <section id="hero" className="showcase-section" style={{ paddingTop: '24px', paddingBottom: '16px' }}>
      {/* Contenedor Centrado de la Imagen */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        maxWidth: '820px',
        margin: '0 auto',
        gap: '24px'
      }}>
        {/* Fila de Badges Centrada */}
        <div className="showcase-row" style={{ justifyContent: 'center' }}>
          <span className="stealth-badge badge-wine">
            <Zap size={12} /> GESTIÓN ESCOLAR 2026
          </span>
          <span className="stealth-badge badge-teal">
            <GraduationCap size={12} /> PRIMARIA (1°-6°) & SECUNDARIA (1°-6°)
          </span>
          <span className="stealth-badge badge-amber">
            <Box size={12} /> RÉGIMEN TRIMESTRAL
          </span>
        </div>

        {/* Título Principal Centrado (Sin 'SISTEMA INTEGRAL NEOBRUTAL') */}
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(2.5rem, 5.5vw, 4.2rem)',
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: '-0.03em',
          color: 'var(--text-heading)',
          margin: 0
        }}>
          Gestor de Notas <span style={{ color: 'var(--wine-400)' }}>Escolares</span>
        </h1>

        {/* Párrafo Descriptivo Centrado */}
        <p style={{
          fontSize: '1.1rem',
          color: 'var(--text-body)',
          maxWidth: '680px',
          lineHeight: 1.75,
          margin: '0 auto'
        }}>
          Frontend interactivo de alto rendimiento para el control y administración académica.
          Permite configurar de forma modular la <strong>cantidad de materias, estudiantes y docentes</strong>,
          diseñado bajo el estándar de evaluación trimestral para los niveles <strong>Primaria y Secundaria</strong>.
        </p>

        {/* Botones de Acción Centrados (Sin botón Esquema BD) */}
        <div className="showcase-row" style={{ justifyContent: 'center', marginTop: '6px' }}>
          <button
            className="btn-stealth btn-primary btn-lg"
            onClick={() => {
              onNavigate('config');
              onShowToast('Accediendo al Configurador Base de Capacidades...');
            }}
          >
            <Sliders size={18} /> Configurar Capacidades
          </button>

          <button
            className="btn-stealth btn-ghost btn-lg"
            onClick={() => {
              onNavigate('matriz');
              onShowToast('Abriendo Planilla Trimestral de Calificaciones...');
            }}
          >
            <Table2 size={18} /> Planilla de Notas <ArrowRight size={16} />
          </button>
        </div>

        {/* Telemetría de Resumen Centrada */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '48px',
          flexWrap: 'wrap',
          marginTop: '16px',
          paddingTop: '20px',
          borderTop: '1px solid var(--wine-900)',
          width: '100%',
          maxWidth: '650px'
        }}>
          <div>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              MATERIAS ACTIVAS
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--wine-300)' }}>
              {metrics.totalMaterias} <small style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Asignaturas</small>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              POBLACIÓN ESTUDIANTIL
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--teal-400)' }}>
              {metrics.totalEstudiantes} <small style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Alumnos</small>
            </div>
          </div>

          <div>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              PLANTEL DOCENTE
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 800, color: 'var(--amber-400)' }}>
              {metrics.totalDocentes} <small style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Profesores</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
