import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Printer,
  Download,
  ShieldCheck
} from 'lucide-react';
import {
  getCursos,
  getEstudiantes,
  getBoletinEstudiante
} from '../services/storageService';
import { generarLibretaPDF } from '../services/pdfReportService';
import DocumentPreviewModal from '../components/common/DocumentPreviewModal';

export default function BoletinImprimibleView({
  targetEstId,
  session,
  onShowToast
}) {
  const todosCursos = useMemo(() => getCursos(), []);

  const cursosPermitidos = useMemo(() => {
    if (session?.rol === 'ASESOR' && session?.docenteId) {
      const propios = todosCursos.filter(c => (c.asesoresIds || []).includes(session.docenteId));
      return propios.length > 0 ? propios : todosCursos;
    }
    return todosCursos;
  }, [session, todosCursos]);

  const [selectedCursoId, setSelectedCursoId] = useState('4A');
  const [selectedStudentId, setSelectedStudentId] = useState(targetEstId || 'EST-4A-02');
  const [previewData, setPreviewData] = useState(null);

  useEffect(() => {
    if (targetEstId) {
      const all = getEstudiantes(null, { incluirEliminados: true });
      const found = all.find(e => e.id === targetEstId);
      if (found && cursosPermitidos.some(c => c.id === found.cursoId)) {
        setSelectedCursoId(found.cursoId);
        setSelectedStudentId(found.id);
      }
    }
  }, [targetEstId, cursosPermitidos]);

  useEffect(() => {
    if (cursosPermitidos.length > 0 && !cursosPermitidos.some(c => c.id === selectedCursoId)) {
      setSelectedCursoId(cursosPermitidos[0].id);
    }
  }, [cursosPermitidos, selectedCursoId]);

  const alumnosCurso = getEstudiantes(selectedCursoId);

  useEffect(() => {
    if (alumnosCurso.length > 0 && !alumnosCurso.some(a => a.id === selectedStudentId)) {
      setSelectedStudentId(alumnosCurso[0].id);
    }
  }, [alumnosCurso, selectedStudentId]);

  const boletin = getBoletinEstudiante(selectedStudentId, { soloPublicados: false });
  if (!boletin) return null;

  const { institucion, estudiante, curso, asesores, materias, promedioGeneral, puestoCurso, totalCurso, apreciacionAsesor } = boletin;

  const nombresAsesores = asesores.length > 0
    ? asesores.map(a => `Prof. ${a.nombres} ${a.apellidos}`).join(' / ')
    : 'Asesoría de Curso';

  const handleDownloadPDF = async () => {
    const prev = await generarLibretaPDF(boletin, { preview: true });
    if (prev) setPreviewData(prev);
  };

  return (
    <section id="boletin" className="showcase-section animate-fade-in">
      <div className="showcase-section-header no-print">
        <div>
          <h2><FileText size={26} color="var(--wine-400)" /> Libreta Escolar Oficial — Exportación PDF & Impresión</h2>
          <p>
            Generación directa de reporte en archivo <strong>.PDF oficial</strong> con el escudo de la <strong>{institucion.nombre}</strong>
            {' '}(RUE <code>{institucion.codigoRue}</code> • Turno {institucion.turno}) y las 14 asignaturas humanísticas.
          </p>
        </div>

        <div className="showcase-row filter-field">
          <select
            className="stealth-select"
            style={{ width: 'auto', minWidth: '165px' }}
            value={selectedCursoId}
            onChange={(e) => setSelectedCursoId(e.target.value)}
          >
            {cursosPermitidos.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>

          <select
            className="stealth-select"
            style={{ width: 'auto', minWidth: '235px' }}
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            {alumnosCurso.map((s) => (
              <option key={s.id} value={s.id}>{s.apellidos}, {s.nombres} ({s.rude})</option>
            ))}
          </select>

          <button type="button" className="btn-stealth btn-teal btn-sm" onClick={handleDownloadPDF}>
            <Download size={15} /> Vista Previa / PDF
          </button>

          <button type="button" className="btn-stealth btn-primary btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Imprimir
          </button>
        </div>
      </div>

      {/* Vista Previa del Boletín Oficial con Escudo del Colegio */}
      <div
        className="card-stealth boletin-print-wrapper"
        style={{
          background: 'var(--bg-surface)',
          padding: '30px 34px',
          border: '2px solid var(--wine-700)',
          borderRadius: '12px'
        }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          borderBottom: '2px solid var(--wine-800)',
          paddingBottom: '18px',
          marginBottom: '22px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <img
              src="/logo-merced.jpg"
              alt="Escudo U.E. La Merced Secundaria"
              style={{
                width: '60px',
                height: '72px',
                objectFit: 'contain',
                background: '#fff',
                padding: '3px',
                borderRadius: '6px',
                border: '1.5px solid var(--wine-600)'
              }}
            />
            <div>
              <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.76rem', color: 'var(--wine-400)', letterSpacing: '0.08em' }}>
                SUBSISTEMA DE EDUCACIÓN REGULAR • LA PAZ - BOLIVIA
              </div>
              <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-heading)', textTransform: 'uppercase' }}>
                {institucion.nombre}
              </h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <strong>CÓDIGO RUE / SIE: {institucion.codigoRue}</strong> • Turno {institucion.turno} • {institucion.nivel}
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Ubicación: {institucion.direccion} ({institucion.departamento || 'La Paz - Bolivia'})
              </div>
            </div>
          </div>

          <div className="boletin-header-meta">
            <span className="stealth-badge badge-wine" style={{ fontSize: '0.8rem', padding: '5px 12px' }}>
              GESTIÓN ESCOLAR {institucion.gestionActiva}
            </span>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              LIBRETA ESCOLAR OFICIAL
            </div>
          </div>
        </div>

        {/* Datos RUDE */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '14px',
          background: 'var(--bg-nested)',
          padding: '14px 18px',
          borderRadius: '8px',
          border: '1px solid var(--wine-850)',
          marginBottom: '22px'
        }}>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>APELLIDOS Y NOMBRES</span>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.92rem' }}>
              {estudiante.apellidos.toUpperCase()}, {estudiante.nombres.toUpperCase()}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>CÓDIGO RUDE</span>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--wine-300)' }}>
              {estudiante.rude}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>CURSO Y PARALELO</span>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
              {curso?.nombre || estudiante.cursoId}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>PROMEDIO ANUAL / PUESTO</span>
            <div style={{ fontWeight: 800, color: 'var(--teal-400)', fontFamily: 'var(--font-mono)', fontSize: '1.02rem' }}>
              {promedioGeneral} pts • #{puestoCurso}/{totalCurso}
            </div>
          </div>
        </div>

        {/* Tabla de las 14 Asignaturas */}
        <div className="table-responsive" style={{ marginBottom: '26px' }}>
          <table className="stealth-table" style={{ fontSize: '0.83rem' }}>
            <thead>
              <tr>
                <th style={{ width: '90px' }}>CÓDIGO</th>
                <th>ÁREA CURRICULAR HUMANÍSTICA (LEY N° 070)</th>
                <th style={{ textAlign: 'center', width: '76px' }}>1° TRIM</th>
                <th style={{ textAlign: 'center', width: '76px' }}>2° TRIM</th>
                <th style={{ textAlign: 'center', width: '76px' }}>3° TRIM</th>
                <th style={{ textAlign: 'center', width: '96px' }}>PROM. ANUAL</th>
                <th style={{ textAlign: 'center', width: '112px' }}>VALORACIÓN</th>
              </tr>
            </thead>
            <tbody>
              {materias.map((mat) => {
                const isApproved = mat.promedioAnual >= 51;
                const isRisk = mat.promedioAnual >= 40 && mat.promedioAnual <= 50;
                return (
                  <tr key={mat.codigo}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--wine-400)', fontSize: '0.78rem' }}>{mat.codigo}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{mat.nombre}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{mat.campo}</div>
                    </td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{mat.t1 ?? '—'}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{mat.t2 ?? '—'}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{mat.t3 ?? '—'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span
                        className={`grade-pill ${isApproved ? 'approved' : isRisk ? 'risk' : 'failed'}`}
                        style={{ padding: '2px 8px', fontSize: '0.84rem' }}
                      >
                        {mat.promedioAnual}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`stealth-badge ${isApproved ? 'badge-teal' : 'badge-rose'}`} style={{ fontSize: '0.65rem' }}>
                        {isApproved ? 'APROBADO' : 'OBSERVADO'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {apreciacionAsesor && (
          <div style={{
            background: 'var(--bg-nested)',
            border: '1.5px solid var(--wine-700)',
            borderRadius: '8px',
            padding: '12px 16px',
            marginBottom: '20px',
            fontSize: '0.84rem'
          }}>
            <strong style={{ color: 'var(--wine-300)', fontFamily: 'var(--font-tech)', display: 'block', marginBottom: '4px' }}>
              APRECIACIÓN CUALITATIVA DE ASESORÍA DE CURSO:
            </strong>
            <span style={{ color: 'var(--text-body)' }}>{apreciacionAsesor}</span>
          </div>
        )}

        {/* Firmas Dinámicas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '24px',
          marginTop: '32px',
          paddingTop: '18px',
          borderTop: '1px solid var(--wine-850)',
          textAlign: 'center'
        }}>
          <div>
            <div style={{ height: '46px', borderBottom: '1px dashed var(--wine-700)', marginBottom: '8px' }} />
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-heading)' }}>
              {nombresAsesores}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Asesor(es) de {curso?.nombre}
            </div>
          </div>

          <div>
            <div style={{ height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
              <span className="stealth-badge badge-wine" style={{ borderStyle: 'dashed', padding: '6px 14px' }}>
                <ShieldCheck size={13} /> SELLO RUE {institucion.codigoRue}
              </span>
            </div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--wine-300)' }}>
              {institucion.nombreCorto}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Turno {institucion.turno} • Gestión {institucion.gestionActiva}
            </div>
          </div>

          <div>
            <div style={{ height: '46px', borderBottom: '1px dashed var(--wine-700)', marginBottom: '8px' }} />
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-heading)' }}>
              {institucion.directorActual}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              {institucion.cargoAutoridad}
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
