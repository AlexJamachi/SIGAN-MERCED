import React from 'react';
import {
  Users,
  GraduationCap,
  BookOpen,
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  School,
  Database,
  Calendar
} from 'lucide-react';

export default function DashboardView({
  metrics,
  colegioInfo,
  onNavigate,
  activeTrimestre
}) {
  const {
    totalEstudiantes,
    totalDocentes,
    totalMaterias,
    totalCursos,
    promedioGlobal,
    tasaAprobacion,
    cuadroDeHonor = [],
    estudiantesEnRiesgo = []
  } = metrics;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Banner Institucional Cyber-Neobrutal Vino */}
      <div className="card-cyber card-wine-featured">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span className="badge badge-wine">SISTEMA ACADÉMICO OFICIAL</span>
              <span className="badge badge-outline">GESTIÓN {colegioInfo?.gestion || 2026}</span>
              <span className="badge badge-teal">PERIODO ACTIVO: {activeTrimestre === 'T1' ? '1er Trimestre' : activeTrimestre === 'T2' ? '2do Trimestre' : '3er Trimestre'}</span>
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              {colegioInfo?.nombre}
            </h2>
            <p style={{ color: 'var(--wine-200)', fontSize: '0.92rem', marginTop: '4px' }}>
              Control Integral de Calificaciones y Rendimiento Curricular para <strong>Niveles Primaria y Secundaria</strong>.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => onNavigate('calificaciones')}
              className="btn btn-primary"
            >
              <span>Matriz de Notas</span>
              <ArrowRight size={16} />
            </button>
            <button
              onClick={() => onNavigate('boletines')}
              className="btn btn-secondary"
            >
              <Award size={16} />
              <span>Ver Boletines</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Grid Neobrutalista */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">
            <span>Padrón Estudiantil</span>
            <Users size={16} style={{ color: 'var(--wine-400)' }} />
          </div>
          <div className="kpi-value">{totalEstudiantes}</div>
          <div className="kpi-footer">
            <span className="badge badge-wine" style={{ padding: '2px 6px', fontSize: '0.7rem' }}>
              {totalCursos} Cursos
            </span>
            <span>Primaria & Secundaria</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Plantel Docente</span>
            <GraduationCap size={16} style={{ color: 'var(--wine-400)' }} />
          </div>
          <div className="kpi-value">{totalDocentes}</div>
          <div className="kpi-footer">
            <span className="badge badge-outline" style={{ padding: '2px 6px', fontSize: '0.7rem' }}>
              100% Asignados
            </span>
            <span>Carga horaria completa</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <span>Materias Curriculares</span>
            <BookOpen size={16} style={{ color: 'var(--wine-400)' }} />
          </div>
          <div className="kpi-value">{totalMaterias}</div>
          <div className="kpi-footer">
            <span className="badge badge-wine" style={{ padding: '2px 6px', fontSize: '0.7rem' }}>
              Plan Oficial
            </span>
            <span>Exactas, Ciencias y Letras</span>
          </div>
        </div>

        <div className="kpi-card is-teal">
          <div className="kpi-label">
            <span>Promedio General</span>
            <TrendingUp size={16} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div className="kpi-value" style={{ color: 'var(--teal-300)' }}>
            {promedioGlobal} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 100</span>
          </div>
          <div className="kpi-footer">
            <CheckCircle size={14} style={{ color: 'var(--teal-400)' }} />
            <span>Nota mínima de aprobación: 51</span>
          </div>
        </div>

        <div className="kpi-card is-teal">
          <div className="kpi-label">
            <span>Tasa de Aprobación</span>
            <Award size={16} style={{ color: 'var(--teal-400)' }} />
          </div>
          <div className="kpi-value" style={{ color: 'var(--teal-300)' }}>
            {tasaAprobacion}%
          </div>
          <div className="kpi-footer">
            <span className="badge badge-teal" style={{ padding: '2px 6px', fontSize: '0.7rem' }}>
              {activeTrimestre}
            </span>
            <span>Evaluación trimestral activa</span>
          </div>
        </div>
      </div>

      {/* Grid Principal: Cuadro de Honor vs Alertas Tempranas de Riesgo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '24px' }}>
        
        {/* Cuadro de Honor */}
        <div className="card-cyber">
          <div className="card-header-line">
            <div className="card-title">
              <Award size={20} style={{ color: 'var(--amber-400)' }} />
              <span>Cuadro de Honor (Top Rendimiento)</span>
            </div>
            <span className="badge badge-amber">MEJORES PROMEDIOS</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {cuadroDeHonor.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No hay calificaciones registradas aún.</p>
            ) : (
              cuadroDeHonor.map((est, idx) => (
                <div
                  key={est.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    backgroundColor: 'var(--bg-nested)',
                    border: '1.5px solid var(--wine-900)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        backgroundColor: idx === 0 ? 'var(--amber-500)' : idx === 1 ? '#94A3B8' : '#D97706',
                        color: '#000',
                        fontWeight: 800,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.92rem' }}>
                        {est.apellidos}, {est.nombres}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {est.cursoId} • RUDE: {est.rude}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--teal-300)' }}>
                      {est.promedio} pts
                    </div>
                    <span className="badge badge-teal" style={{ fontSize: '0.65rem' }}>
                      Excelente
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Alertas Tempranas de Riesgo Académico */}
        <div className="card-cyber">
          <div className="card-header-line">
            <div className="card-title">
              <AlertTriangle size={20} style={{ color: 'var(--rose-400)' }} />
              <span>Seguimiento y Riesgo Académico</span>
            </div>
            <span className="badge badge-rose">ALERTA PEDAGÓGICA</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {estudiantesEnRiesgo.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <CheckCircle size={32} style={{ color: 'var(--teal-400)', margin: '0 auto 8px auto' }} />
                <p>No se registran estudiantes en riesgo crítico de reprobación.</p>
              </div>
            ) : (
              estudiantesEnRiesgo.map((est) => (
                <div
                  key={est.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    backgroundColor: 'rgba(225, 29, 72, 0.06)',
                    border: '1.5px solid var(--rose-900)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.92rem' }}>
                      {est.apellidos}, {est.nombres}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--rose-400)' }}>
                      {est.cursoId} • Apoderado: {est.tutorNombre} ({est.tutorTelefono})
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.15rem', fontWeight: 800, color: 'var(--rose-400)' }}>
                      {est.promedio} pts
                    </div>
                    <span className="badge badge-rose" style={{ fontSize: '0.65rem' }}>
                      {est.materiasReprobadas} materia(s) &lt; 51
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Panel Informativo de Arquitectura de Backend */}
      <div className="card-cyber" style={{ background: 'var(--bg-nested)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Database size={24} style={{ color: 'var(--wine-400)' }} />
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.98rem' }}>
                Estructura Lista para Conexión con Backend y Base de Datos
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Toda la información de este gestor está normalizada en formato relacional (Colegio, Cursos, Materias, Docentes, Estudiantes, Calificaciones).
              </div>
            </div>
          </div>
          <button
            onClick={() => onNavigate('database')}
            className="btn btn-secondary btn-sm"
          >
            <span>Ver Esquema SQL & JSON</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
