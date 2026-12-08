import React, { useState } from 'react';
import {
  BarChart3,
  Users,
  GraduationCap,
  BookOpen,
  Award,
  AlertTriangle,
  Percent,
  CheckCircle2,
  FileText,
  Download,
  PieChart
} from 'lucide-react';
import { getMetricasInstitucionales, getCursos, getInstitucion } from '../services/storageService';
import { generarReporteEstadisticoPDF } from '../services/pdfReportService';
import DocumentPreviewModal from '../components/common/DocumentPreviewModal';

export default function DashboardMetricsView({
  activeTrimestre,
  onNavigateToBoletin,
  onShowToast
}) {
  const [cursoFiltro, setCursoFiltro] = useState('Todos');
  const [previewData, setPreviewData] = useState(null);
  const cursos = getCursos();
  const institucion = getInstitucion();
  const data = getMetricasInstitucionales(activeTrimestre, cursoFiltro);

  // Cálculo para Gráfico Donut Proporcional (SVG)
  const totalDist = Math.max(1, data.distribucionNotas.total);
  const pctAprob = (data.distribucionNotas.aprobados / totalDist) * 100;
  const pctRiesgo = (data.distribucionNotas.riesgo / totalDist) * 100;
  const pctCritico = (data.distribucionNotas.criticos / totalDist) * 100;

  const radius = 56;
  const circ = 2 * Math.PI * radius;
  const lenAprob = (pctAprob / 100) * circ;
  const lenRiesgo = (pctRiesgo / 100) * circ;
  const lenCritico = (pctCritico / 100) * circ;

  const handleDownloadPDF = async () => {
    const prev = await generarReporteEstadisticoPDF(institucion, data, activeTrimestre, { preview: true });
    if (prev) setPreviewData(prev);
  };

  return (
    <section id="metricas" className="showcase-section animate-fade-in">
      <div className="showcase-section-header">
        <div>
          <h2><BarChart3 size={26} color="var(--wine-400)" /> Gráficos Estadísticos, Centralizador & Cuadro de Honor</h2>
          <p>
            Análisis gráfico del rendimiento académico por grado (1° a 6° de Secundaria), distribución de condición escolar,
            ranking de excelencia y exportación de <strong>reporte ejecutivo en PDF</strong>.
          </p>
        </div>

        <div className="showcase-row filter-field">
          <select
            className="stealth-select"
            style={{ width: 'auto', minWidth: '200px' }}
            value={cursoFiltro}
            onChange={(e) => setCursoFiltro(e.target.value)}
          >
            <option value="Todos">18 Paralelos (1°A–6°C)</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>

          <button type="button" className="btn-stealth btn-primary btn-sm" onClick={handleDownloadPDF}>
            <Download size={14} /> Reporte PDF ({activeTrimestre})
          </button>
        </div>
      </div>

      {/* KPIs en Vivo */}
      <div className="showcase-grid-4">
        <div className="card-stealth card-featured card-teal-accent">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="metric-header">
            <span className="metric-label">PADRÓN ACTIVO</span>
            <Users size={18} color="var(--teal-400)" />
          </div>
          <div className="metric-value">
            {data.estudiantesFiltrados} <small>Alumnos</small>
          </div>
          <div className="metric-footer">
            <span>{data.eliminadosCount} en baja lógica</span>
            <span style={{ color: 'var(--teal-400)', fontWeight: 700 }}>RUDE Activo</span>
          </div>
        </div>

        <div className="card-stealth card-featured card-accent">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="metric-header">
            <span className="metric-label">PLANTEL Y ASESORÍAS</span>
            <GraduationCap size={18} color="var(--wine-400)" />
          </div>
          <div className="metric-value">
            {data.totalDocentes} <small>Docentes</small>
          </div>
          <div className="metric-footer">
            <span>{data.cursosConDobleAsesor} cursos con 2 tutores</span>
            <span style={{ color: 'var(--wine-300)', fontWeight: 700 }}>Turno Tarde</span>
          </div>
        </div>

        <div className="card-stealth card-featured" style={{ borderLeft: '4px solid var(--amber-500)' }}>
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="metric-header">
            <span className="metric-label">PROMEDIO GENERAL</span>
            <BookOpen size={18} color="var(--amber-400)" />
          </div>
          <div className="metric-value">
            {data.promedioInstitucional} <small>/ 100 pts</small>
          </div>
          <div className="metric-footer">
            <span>14 Asignaturas Ley 070</span>
            <span style={{ color: 'var(--amber-400)', fontWeight: 700 }}>Trimestre {activeTrimestre}</span>
          </div>
        </div>

        <div className="card-stealth card-featured card-teal-accent">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="metric-header">
            <span className="metric-label">TASA DE APROBACIÓN</span>
            <Percent size={18} color="var(--teal-400)" />
          </div>
          <div className="metric-value">
            {data.tasaAprobacion}<small>%</small>
          </div>
          <div className="metric-progress">
            <div className="metric-progress-bar" style={{ width: `${data.tasaAprobacion}%` }} />
          </div>
          <div className="metric-footer">
            <span>Mínimo: 51 pts</span>
            <span style={{ color: 'var(--amber-400)', fontWeight: 700 }}>{data.riesgoTempranoCount} riesgo 40–50</span>
          </div>
        </div>
      </div>

      {/* SECCIÓN DE GRÁFICOS ESTADÍSTICOS INTERACTIVOS (SVG) */}
      <div className="showcase-grid-2">
        {/* Gráfico 1: Barras de Rendimiento por Año de Escolaridad (1° a 6° Secundaria) */}
        <div className="card-stealth card-featured" style={{ gap: '14px' }}>
          <div className="metric-header" style={{ marginBottom: 0 }}>
            <span className="metric-label" style={{ color: 'var(--wine-300)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 size={17} /> GRÁFICO DE BARRAS: PROMEDIO POR GRADO (1° A 6° SECUNDARIA)
            </span>
            <span className="stealth-badge badge-wine">{activeTrimestre}</span>
          </div>

          <div style={{ width: '100%', overflowX: 'auto' }}>
            <svg viewBox="0 0 500 220" style={{ width: '100%', height: 'auto', minHeight: '195px', display: 'block' }}>
              {/* Líneas guía horizontales */}
              {[25, 51, 75, 100].map((val) => {
                const y = 185 - (val / 100) * 150;
                const isMin = val === 51;
                return (
                  <g key={val}>
                    <line
                      x1="44"
                      y1={y}
                      x2="482"
                      y2={y}
                      stroke={isMin ? '#F59E0B' : 'rgba(255,241,245,0.09)'}
                      strokeDasharray={isMin ? '4 4' : undefined}
                      strokeWidth={isMin ? '1.3' : '1'}
                    />
                    <text x="8" y={y + 4} fill={isMin ? 'var(--amber-400)' : 'var(--text-muted)'} fontSize="10" fontFamily="JetBrains Mono">
                      {val}p
                    </text>
                  </g>
                );
              })}

              {/* Barras por Grado */}
              {data.rendimientoPorGrado.map((item, idx) => {
                const barH = Math.max(8, (item.promedio / 100) * 150);
                const x = 62 + idx * 70;
                const y = 185 - barH;
                return (
                  <g key={item.grado}>
                    <defs>
                      <linearGradient id={`gradBar${idx}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E64E8C" />
                        <stop offset="100%" stopColor="#7E1844" />
                      </linearGradient>
                    </defs>
                    <rect
                      x={x}
                      y={y}
                      width="42"
                      height={barH}
                      rx="5"
                      fill={`url(#gradBar${idx})`}
                      stroke="#F381B0"
                      strokeWidth="1"
                    />
                    <text
                      x={x + 21}
                      y={y - 7}
                      textAnchor="middle"
                      fill="var(--text-heading)"
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="JetBrains Mono"
                    >
                      {item.promedio}
                    </text>
                    <text
                      x={x + 21}
                      y="204"
                      textAnchor="middle"
                      fill="var(--text-body)"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="Chakra Petch"
                    >
                      {item.grado}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <span>Línea segmentada ámbar = Nota mínima de aprobación ministerial (51 pts)</span>
            <span style={{ color: 'var(--teal-300)', fontFamily: 'var(--font-mono)' }}>Escala: 0–100 pts</span>
          </div>
        </div>

        {/* Gráfico 2: Anillo Estadístico de Condición Académica + Evolución T1-T2-T3 */}
        <div className="card-stealth card-featured" style={{ gap: '14px' }}>
          <div className="metric-header" style={{ marginBottom: 0 }}>
            <span className="metric-label" style={{ color: 'var(--teal-300)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PieChart size={17} /> DISTRIBUCIÓN DE CONDICIÓN ESCOLAR & EVOLUCIÓN TRIMESTRAL
            </span>
            <span className="stealth-badge badge-teal">{data.distribucionNotas.total} NOTAS</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', alignItems: 'center', gap: '16px' }}>
            {/* Donut SVG */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg width="160" height="160" viewBox="0 0 150 150">
                <circle cx="75" cy="75" r={radius} fill="none" stroke="var(--bg-surface-hover)" strokeWidth="18" />
                {/* Segmento Aprobados */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="18"
                  strokeDasharray={`${lenAprob} ${circ}`}
                  transform="rotate(-90 75 75)"
                />
                {/* Segmento Riesgo 40-50 */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="18"
                  strokeDasharray={`${lenRiesgo} ${circ}`}
                  strokeDashoffset={-lenAprob}
                  transform="rotate(-90 75 75)"
                />
                {/* Segmento Crítico <40 */}
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#F43F5E"
                  strokeWidth="18"
                  strokeDasharray={`${lenCritico} ${circ}`}
                  strokeDashoffset={-(lenAprob + lenRiesgo)}
                  transform="rotate(-90 75 75)"
                />
                <text x="75" y="71" textAnchor="middle" fill="var(--text-heading)" fontSize="18" fontWeight="800" fontFamily="Syne">
                  {data.tasaAprobacion}%
                </text>
                <text x="75" y="88" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5" fontFamily="JetBrains Mono">
                  APROBADOS
                </text>
              </svg>
            </div>

            {/* Leyenda y Evolución T1 -> T2 -> T3 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--teal-300)' }}>● Aprobados (&ge;51 pts)</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>{data.distribucionNotas.aprobados} ({pctAprob.toFixed(1)}%)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--amber-400)' }}>● Riesgo Temprano (40–50)</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>{data.distribucionNotas.riesgo} ({pctRiesgo.toFixed(1)}%)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <span style={{ color: 'var(--rose-400)' }}>● Reprobación (&lt;40 pts)</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>{data.distribucionNotas.criticos} ({pctCritico.toFixed(1)}%)</strong>
              </div>

              <div style={{ borderTop: '1px solid var(--wine-900)', paddingTop: '8px', marginTop: '4px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '6px', fontFamily: 'var(--font-tech)' }}>
                  PROGRESIÓN TRIMESTRAL DE PROMEDIOS:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {data.evolucionTrimestral.map((ev) => (
                    <div
                      key={ev.periodo}
                      style={{
                        background: 'var(--bg-nested)',
                        border: '1px solid var(--wine-850)',
                        borderRadius: '6px',
                        padding: '6px',
                        textAlign: 'center'
                      }}
                    >
                      <div style={{ fontSize: '0.68rem', color: 'var(--wine-300)', fontFamily: 'var(--font-mono)' }}>{ev.periodo}</div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-heading)', fontFamily: 'var(--font-mono)' }}>
                        {ev.promedio}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cuadro de Honor + Seguimiento Temprano */}
      <div className="showcase-grid-2">
        <div className="card-stealth card-featured" style={{ borderTop: '3px solid var(--amber-500)' }}>
          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--amber-400)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={18} /> CUADRO DE HONOR ({activeTrimestre})
            </span>
            <span className="stealth-badge badge-amber">TOP EXCELENCIA</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {data.cuadroHonor.slice(0, 6).map((est) => {
              const medalla = est.puesto === 1 ? '🥇' : est.puesto === 2 ? '🥈' : est.puesto === 3 ? '🥉' : '🎖️';
              return (
                <div
                  key={est.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'var(--bg-nested)',
                    border: '1px solid var(--wine-850)',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.15rem' }}>{medalla}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.88rem' }}>
                        {est.apellidos}, {est.nombres}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Paralelo <strong>{est.cursoId}</strong> • RUDE {est.rude}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="grade-pill approved" style={{ fontSize: '0.86rem', padding: '2px 9px' }}>
                      {est.promedio} pts
                    </span>
                    {onNavigateToBoletin && (
                      <button
                        type="button"
                        className="btn-stealth btn-ghost btn-icon btn-sm"
                        style={{ width: '28px', height: '28px' }}
                        title="Emitir libreta PDF"
                        onClick={() => onNavigateToBoletin(est.id)}
                      >
                        <FileText size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-stealth card-featured" style={{ borderTop: '3px solid var(--rose-500)' }}>
          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--rose-400)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} /> ALERTA TEMPRANA DE RIESGO (40–50 PTS)
            </span>
            <span className="stealth-badge badge-rose">{data.totalAlertasCount} CASOS</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
            {data.alertasRiesgo.slice(0, 6).map((alerta) => (
              <div
                key={alerta.id}
                style={{
                  background: alerta.esRiesgoTemprano ? 'rgba(245, 158, 11, 0.07)' : 'rgba(244, 63, 94, 0.07)',
                  border: alerta.esRiesgoTemprano ? '1px solid var(--amber-600)' : '1px solid var(--rose-700)',
                  borderRadius: '8px',
                  padding: '10px 14px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.87rem' }}>
                    {alerta.nombre} <span className="stealth-badge badge-wine" style={{ marginLeft: '5px', fontSize: '0.62rem' }}>{alerta.cursoId}</span>
                  </span>
                  <span className={`grade-pill ${alerta.esRiesgoTemprano ? 'risk' : 'failed'}`} style={{ fontSize: '0.8rem', padding: '2px 8px' }}>
                    {alerta.nota} pts
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', fontSize: '0.74rem', color: alerta.esRiesgoTemprano ? 'var(--amber-400)' : 'var(--rose-300)' }}>
                  <span>{alerta.materiaNombre} • {alerta.nivelAlerta}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{alerta.dimensionBaja}</span>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--teal-400)', fontSize: '0.78rem' }}>
              <CheckCircle2 size={14} />
              <span>Gráficos y alertas actualizados automáticamente al guardar notas en el Cuaderno Pedagógico.</span>
            </div>
          </div>
        </div>
      </div>

      <DocumentPreviewModal
        previewData={previewData}
        onClose={() => setPreviewData(null)}
        onShowToast={onShowToast}
      />
    </section>
  );
}
