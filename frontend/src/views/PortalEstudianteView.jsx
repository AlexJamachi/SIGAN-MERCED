import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Printer,
  Download,
  CheckCircle2,
  Clock,
  KeyRound
} from 'lucide-react';
import { getBoletinEstudiante } from '../services/storageService';
import { generarLibretaPDF } from '../services/pdfReportService';
import DocumentPreviewModal from '../components/common/DocumentPreviewModal';

export default function PortalEstudianteView({
  session,
  onOpenLoginModal,
  onShowToast
}) {
  const [previewData, setPreviewData] = useState(null);
  const boletin = getBoletinEstudiante(session?.estudianteId, { soloPublicados: true });
  if (!boletin) return null;

  const { institucion, cierres, estudiante, curso, asesores, materias, promedioGeneral, apreciacionAsesor } = boletin;

  const handleDownloadPDF = async () => {
    const prev = await generarLibretaPDF(boletin, { preview: true });
    if (prev) setPreviewData(prev);
  };

  return (
    <section id="mi-boletin" className="showcase-section animate-fade-in">
      <div className="showcase-section-header no-print">
        <div>
          <h2><ShieldCheck size={26} color="var(--teal-400)" /> Portal Estudiantil — Mi Boletín Académico</h2>
          <p>
            Consulta individual segura para estudiantes de la <strong>{institucion.nombre}</strong>.
            Solo se muestran calificaciones de trimestres <strong>cerrados y publicados por Dirección</strong>.
          </p>
        </div>

        <div className="showcase-row">
          <button type="button" className="btn-stealth btn-outline btn-sm" onClick={onOpenLoginModal}>
            <KeyRound size={14} /> Cambiar Sesión
          </button>
          <button type="button" className="btn-stealth btn-teal btn-sm" onClick={handleDownloadPDF}>
            <Download size={14} /> Vista Previa / PDF
          </button>
          <button type="button" className="btn-stealth btn-primary btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Imprimir
          </button>
        </div>
      </div>

      {/* Aviso de Aislamiento Anti-IDOR */}
      <div
        className="no-print"
        style={{
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1.5px solid var(--teal-600)',
          borderRadius: '10px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem' }}>
          <Lock size={17} color="var(--teal-400)" />
          <span>
            <strong style={{ color: 'var(--teal-300)' }}>Protección Anti-IDOR Activa:</strong>{' '}
            Sesión vinculada exclusivamente al RUDE <code>{estudiante.rude}</code> ({estudiante.apellidos}, {estudiante.nombres}).
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['T1', 'T2', 'T3'].map((per) => {
            const pub = cierres[per]?.publicado;
            return (
              <span
                key={per}
                className={`stealth-badge ${pub ? 'badge-teal' : 'badge-amber'}`}
                style={{ fontSize: '0.67rem' }}
              >
                {pub ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                {per}: {pub ? 'PUBLICADO' : 'EN CARGA DOCENTE'}
              </span>
            );
          })}
        </div>
      </div>

      {/* Boletín Personal con Escudo Oficial */}
      <div
        className="card-stealth boletin-print-wrapper"
        style={{
          padding: '28px 32px',
          border: '2px solid var(--wine-700)',
          borderRadius: '12px'
        }}
      >
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          borderBottom: '2px solid var(--wine-850)',
          paddingBottom: '16px',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <img
              src="/logo-merced.jpg"
              alt="Escudo U.E. La Merced Secundaria"
              style={{ width: '50px', height: '60px', objectFit: 'contain', background: '#fff', padding: '2px', borderRadius: '6px', border: '1.5px solid var(--wine-600)' }}
            />
            <div>
              <h3 style={{ fontSize: '1.25rem', textTransform: 'uppercase' }}>{institucion.nombre}</h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                RUE / SIE: {institucion.codigoRue} • Turno {institucion.turno} • Gestión {institucion.gestionActiva}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {institucion.direccion} — Macrodistrito {institucion.macrodistrito || 'Periférica'}, La Paz
              </div>
            </div>
          </div>
          <span className="stealth-badge badge-teal">BOLETÍN INDIVIDUAL ESTUDIANTIL</span>
        </div>

        {/* Ficha Propia */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '14px',
          background: 'var(--bg-nested)',
          border: '1px solid var(--wine-850)',
          borderRadius: '8px',
          padding: '14px 18px',
          marginBottom: '20px'
        }}>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>ESTUDIANTE</span>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
              {estudiante.apellidos}, {estudiante.nombres}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>CÓDIGO RUDE</span>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--wine-300)' }}>
              {estudiante.rude}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>CURSO Y ASESORÍA</span>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{curso?.nombre}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {asesores.map(a => `Prof. ${a.nombres.split(' ')[0]} ${a.apellidos.split(' ')[0]}`).join(' / ')}
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>PROMEDIO PUBLICADO</span>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '1.08rem', color: 'var(--teal-400)' }}>
              {promedioGeneral} pts
            </div>
          </div>
        </div>

        {/* Tabla */}
        <div className="table-responsive">
          <table className="stealth-table">
            <thead>
              <tr>
                <th style={{ width: '90px' }}>CÓDIGO</th>
                <th>ASIGNATURA HUMANÍSTICA</th>
                <th style={{ textAlign: 'center', width: '110px' }}>1° TRIM (T1)</th>
                <th style={{ textAlign: 'center', width: '110px' }}>2° TRIM (T2)</th>
                <th style={{ textAlign: 'center', width: '110px' }}>3° TRIM (T3)</th>
                <th style={{ textAlign: 'center', width: '105px' }}>PROMEDIO</th>
                <th style={{ textAlign: 'center', width: '120px' }}>CONDICIÓN</th>
              </tr>
            </thead>
            <tbody>
              {materias.map((mat) => {
                const renderTrimCell = (val) => {
                  if (val === null) {
                    return (
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}>
                        No publicado
                      </span>
                    );
                  }
                  const color = val >= 51 ? 'var(--teal-300)' : val >= 40 ? 'var(--amber-400)' : 'var(--rose-400)';
                  return <strong style={{ fontFamily: 'var(--font-mono)', color }}>{val}</strong>;
                };

                return (
                  <tr key={mat.codigo}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--wine-300)', fontSize: '0.78rem' }}>{mat.codigo}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{mat.nombre}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{mat.campo}</div>
                    </td>
                    <td style={{ textAlign: 'center' }}>{renderTrimCell(mat.t1)}</td>
                    <td style={{ textAlign: 'center' }}>{renderTrimCell(mat.t2)}</td>
                    <td style={{ textAlign: 'center' }}>{renderTrimCell(mat.t3)}</td>
                    <td style={{ textAlign: 'center' }}>
                      {mat.promedioAnual === null ? (
                        <span style={{ color: 'var(--text-muted)' }}>—</span>
                      ) : (
                        <span className={`grade-pill ${mat.promedioAnual >= 51 ? 'approved' : mat.promedioAnual >= 40 ? 'risk' : 'failed'}`} style={{ fontSize: '0.84rem', padding: '2px 8px' }}>
                          {mat.promedioAnual}
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      {mat.promedioAnual === null ? (
                        <span className="stealth-badge badge-amber" style={{ fontSize: '0.64rem' }}>EN PROCESO</span>
                      ) : mat.promedioAnual >= 51 ? (
                        <span className="stealth-badge badge-teal" style={{ fontSize: '0.64rem' }}>APROBADO</span>
                      ) : (
                        <span className="stealth-badge badge-rose" style={{ fontSize: '0.64rem' }}>OBSERVADO</span>
                      )}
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
            border: '1.5px solid var(--teal-700)',
            borderRadius: '8px',
            padding: '12px 16px',
            marginTop: '18px',
            fontSize: '0.83rem'
          }}>
            <strong style={{ color: 'var(--teal-300)', fontFamily: 'var(--font-tech)', display: 'block', marginBottom: '4px' }}>
              APRECIACIÓN FORMATIVA DE ASESORÍA:
            </strong>
            <span style={{ color: 'var(--text-body)' }}>{apreciacionAsesor}</span>
          </div>
        )}
      </div>

      <DocumentPreviewModal
        previewData={previewData}
        onClose={() => setPreviewData(null)}
        onShowToast={onShowToast}
      />
    </section>
  );
}
