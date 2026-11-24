import React from 'react';
import { 
  BarChart3, 
  Users, 
  GraduationCap, 
  BookOpen, 
  Award, 
  AlertTriangle, 
  TrendingUp, 
  Percent,
  CheckCircle2
} from 'lucide-react';

export default function DashboardMetricsView({
  metrics,
  colegioInfo,
  activeTrimestre
}) {
  return (
    <section id="metricas" className="showcase-section">
      <div className="showcase-section-header">
        <div>
          <h2><BarChart3 size={26} color="var(--wine-400)" /> Métricas Institucionales & Cuadro de Honor</h2>
          <p>
            Supervisión del rendimiento escolar en el {activeTrimestre} (Gestión 2026), tasas de aprobación y alertas pedagógicas tempranas.
          </p>
        </div>
        <div className="showcase-row">
          <span className="stealth-badge badge-wine">REPORTE CONSOLIDADO {activeTrimestre}</span>
        </div>
      </div>

      {/* Bento Grid de KPIs */}
      <div className="showcase-grid-4">
        {/* KPI 1: Estudiantes */}
        <div className="card-stealth card-featured card-teal-accent">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="crosshair-bl">+</div>
          <div className="crosshair-br">+</div>
          <div className="metric-header">
            <span className="metric-label">PADRÓN ESTUDIANTIL</span>
            <Users size={18} color="var(--teal-400)" />
          </div>
          <div className="metric-value">
            {metrics.totalEstudiantes} <small>Alumnos</small>
          </div>
          <div className="metric-footer">
            <span>Primaria & Secundaria</span>
            <span style={{ color: 'var(--teal-400)', fontWeight: 700 }}>100% Indexados</span>
          </div>
        </div>

        {/* KPI 2: Plantel Docente */}
        <div className="card-stealth card-featured card-accent">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="crosshair-bl">+</div>
          <div className="crosshair-br">+</div>
          <div className="metric-header">
            <span className="metric-label">PLANTEL DOCENTE</span>
            <GraduationCap size={18} color="var(--wine-400)" />
          </div>
          <div className="metric-value">
            {metrics.totalDocentes} <small>Profesores</small>
          </div>
          <div className="metric-footer">
            <span>12 Grados Cubiertos</span>
            <span style={{ color: 'var(--wine-300)', fontWeight: 700 }}>Activos</span>
          </div>
        </div>

        {/* KPI 3: Materias */}
        <div className="card-stealth card-featured" style={{ borderLeft: '4px solid var(--amber-500)' }}>
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="crosshair-bl">+</div>
          <div className="crosshair-br">+</div>
          <div className="metric-header">
            <span className="metric-label">PLAN DE ESTUDIOS</span>
            <BookOpen size={18} color="var(--amber-400)" />
          </div>
          <div className="metric-value">
            {metrics.totalMaterias} <small>Asignaturas</small>
          </div>
          <div className="metric-footer">
            <span>Curriculares Oficiales</span>
            <span style={{ color: 'var(--amber-400)', fontWeight: 700 }}>En Régimen</span>
          </div>
        </div>

        {/* KPI 4: Promedio y Tasa */}
        <div className="card-stealth card-featured card-teal-accent">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="crosshair-bl">+</div>
          <div className="crosshair-br">+</div>
          <div className="metric-header">
            <span className="metric-label">TASA DE APROBACIÓN</span>
            <Percent size={18} color="var(--teal-400)" />
          </div>
          <div className="metric-value">
            {metrics.tasaAprobacion || '88.5'}<small>%</small>
          </div>
          <div className="metric-progress">
            <div className="metric-progress-bar" style={{ width: `${metrics.tasaAprobacion || 88.5}%` }} />
          </div>
          <div className="metric-footer">
            <span>Meta Anual: &gt; 85%</span>
            <span style={{ color: 'var(--teal-400)', fontWeight: 700 }}>+2.4% vs T1</span>
          </div>
        </div>
      </div>

      {/* Grid 2 Columnas: Cuadro de Honor vs Alertas de Riesgo */}
      <div className="showcase-grid-2">
        {/* Cuadro de Honor */}
        <div className="card-stealth card-featured" style={{ borderTop: '3px solid var(--amber-500)' }}>
          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--amber-400)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={18} /> CUADRO DE HONOR ESCOLAR ({activeTrimestre})
            </span>
            <span className="stealth-badge badge-amber">TOP MEJORES PROMEDIOS</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
            Estudiantes distinguidos con mayor excelencia académica en las dimensiones Saber, Hacer y Ser-Decidir:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { puesto: 1, nombre: 'Condori Mamani Erika Belén', curso: '3° de Secundaria A', promedio: 99, medalla: '🥇' },
              { puesto: 2, nombre: 'Jamachi Mendoza Adriana Paz', curso: '3° de Secundaria A', promedio: 98, medalla: '🥈' },
              { puesto: 3, nombre: 'Alarcón Quispe Jhoel Carlos', curso: '3° de Secundaria A', promedio: 93, medalla: '🥉' },
              { puesto: 4, nombre: 'Mamani Ticona Nayra Lucia', curso: '3° de Secundaria A', promedio: 91, medalla: '🎖️' },
            ].map((honor) => (
              <div
                key={honor.puesto}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--bg-nested)',
                  border: '1px solid var(--wine-850)',
                  borderRadius: '8px',
                  padding: '10px 14px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '1.2rem' }}>{honor.medalla}</span>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.9rem' }}>{honor.nombre}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{honor.curso}</div>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span className="grade-pill approved" style={{ fontSize: '0.9rem' }}>{honor.promedio} pts</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alertas Pedagógicas de Riesgo */}
        <div className="card-stealth card-featured" style={{ borderTop: '3px solid var(--rose-500)' }}>
          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--rose-400)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} /> SEGUIMIENTO PEDAGÓGICO (&lt; 51 PTS)
            </span>
            <span className="stealth-badge badge-rose">ATENCIÓN DOCENTE</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
            Alumnos que requieren reforzamiento académico inmediato en materias específicas:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { nombre: 'Huanca Apaza Rodrigo Gabriel', curso: '3° Secundaria A', materia: 'Matemática', nota: 48, motivo: 'Dimensión Saber requiere refuerzo' },
              { nombre: 'Quispe Ramos Cristian David', curso: '3° Secundaria A', materia: 'Física Aplicada', nota: 44, motivo: 'Dimensión Hacer pendiente de entrega' },
            ].map((alerta, idx) => (
              <div
                key={idx}
                style={{
                  background: 'rgba(244, 63, 94, 0.06)',
                  border: '1px solid var(--rose-700)',
                  borderRadius: '8px',
                  padding: '12px 14px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.9rem' }}>{alerta.nombre}</span>
                  <span className="grade-pill failed" style={{ fontSize: '0.85rem', padding: '2px 8px' }}>{alerta.nota} pts</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--rose-300)' }}>
                  <span>{alerta.curso} • {alerta.materia}</span>
                  <span>{alerta.motivo}</span>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 'auto', paddingTop: '10px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--teal-400)', fontSize: '0.8rem' }}>
              <CheckCircle2 size={14} />
              <span>El 92% del padrón estudiantil se encuentra en rango regular o sobresaliente.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
