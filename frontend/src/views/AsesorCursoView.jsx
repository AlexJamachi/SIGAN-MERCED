import React, { useState, useMemo } from 'react';
import {
  ClipboardList,
  UserCheck,
  AlertTriangle,
  FileText,
  Download,
  Award,
  MessageSquarePlus,
  Save
} from 'lucide-react';
import {
  getCursos,
  getSabanaAsesorCurso,
  getApreciacionEstudiante,
  saveApreciacionEstudiante
} from '../services/storageService';
import DocumentPreviewModal from '../components/common/DocumentPreviewModal';
import PaginationControls from '../components/common/PaginationControls';
import Modal from '../components/common/Modal';

export default function AsesorCursoView({
  activeTrimestre,
  setActiveTrimestre,
  session,
  onNavigateToBoletin,
  onShowToast
}) {
  const todosCursos = useMemo(() => getCursos(), []);

  const cursosAsesorados = useMemo(() => {
    if (session?.rol === 'DIRECTOR') return todosCursos;
    if (session?.docenteId) {
      const propios = todosCursos.filter(c => (c.asesoresIds || []).includes(session.docenteId));
      return propios.length > 0 ? propios : todosCursos.filter(c => c.id === '4A');
    }
    return todosCursos.filter(c => c.id === '4A');
  }, [session, todosCursos]);

  const [cursoId, setCursoId] = useState(cursosAsesorados[0]?.id || '4A');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [previewData, setPreviewData] = useState(null);

  // Modal de Apreciación Cualitativa
  const [apreciacionTarget, setApreciacionTarget] = useState(null);
  const [apreciacionTexto, setApreciacionTexto] = useState('');

  const sabana = getSabanaAsesorCurso(cursoId, activeTrimestre);
  const totalPages = Math.max(1, Math.ceil(sabana.filas.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedFilas = sabana.filas.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openApreciacionModal = (est) => {
    setApreciacionTarget(est);
    setApreciacionTexto(getApreciacionEstudiante(est.id));
  };

  const handleSaveApreciacion = (e) => {
    e.preventDefault();
    if (!apreciacionTarget) return;
    saveApreciacionEstudiante(apreciacionTarget.id, apreciacionTexto, session);
    setApreciacionTarget(null);
    if (onShowToast) {
      onShowToast(`Apreciación cualitativa guardada para ${apreciacionTarget.apellidos}, ${apreciacionTarget.nombres}.`);
    }
  };

  const handleExportSabana = () => {
    const headers = [
      'Puesto',
      'RUDE',
      'Estudiante',
      ...sabana.materias.map(m => m.codigo),
      'Promedio',
      'Obs (<51)'
    ];
    const tableRows = [];
    let csv = headers.join(',') + '\n';
    sabana.filas.forEach((f) => {
      const notas = sabana.materias.map(m => f.notasPorMateria[m.id] ?? 0);
      tableRows.push([
        `#${f.puesto}`,
        f.estudiante.rude,
        `${f.estudiante.apellidos}, ${f.estudiante.nombres}`,
        ...notas,
        f.promedio,
        f.reprobadasCount
      ]);
      csv += `${f.puesto},${f.estudiante.rude},"${f.estudiante.apellidos} ${f.estudiante.nombres}",${notas.join(',')},${f.promedio},${f.reprobadasCount}\n`;
    });

    const filename = `Sabana_Asesoria_${cursoId}_${activeTrimestre}.csv`;
    setPreviewData({
      mode: 'csv',
      title: `Vista Previa — Sábana Transversal ${sabana.curso.nombre} (${activeTrimestre})`,
      filename,
      headers,
      rows: tableRows,
      csvText: csv,
      onDownload: () => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }
    });
  };

  return (
    <section id="asesor" className="showcase-section animate-fade-in">
      <div className="showcase-section-header">
        <div>
          <h2><ClipboardList size={26} color="var(--wine-400)" /> Panel de Asesoría de Curso — Lectura Transversal</h2>
          <p>
            Lectura integral de <strong>todas las materias humanísticas</strong> del paralelo asesorado, alertas tempranas (<code>40–50 pts</code>),
            redacción de <strong>apreciación cualitativa</strong> y emisión de libretas.
          </p>
        </div>

        <div className="showcase-row">
          <button type="button" className="btn-stealth btn-outline btn-sm" onClick={handleExportSabana}>
            <Download size={14} /> Vista Previa Sábana CSV
          </button>
        </div>
      </div>

      {/* Ficha del Curso Asesorado */}
      <div className="card-stealth card-featured" style={{ padding: '18px 22px', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              CURSO TUTORADO:
            </span>
            <select
              className="stealth-select"
              style={{ width: 'auto', minWidth: '215px' }}
              value={cursoId}
              onChange={(e) => {
                setCursoId(e.target.value);
                setCurrentPage(1);
              }}
            >
              {cursosAsesorados.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>

            <div className="nav-trimester-toggle">
              {['T1', 'T2', 'T3'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`nav-trimester-btn ${activeTrimestre === t ? 'is-active' : ''}`}
                  onClick={() => setActiveTrimestre(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="stealth-badge badge-amber">
              <UserCheck size={12} />
              ASESORES ({sabana.asesores.length}/2):{' '}
              {sabana.asesores.map(a => `Prof. ${a.nombres.split(' ')[0]} ${a.apellidos.split(' ')[0]}`).join(' & ')}
            </span>
            <span className="stealth-badge badge-teal">
              <Award size={12} /> Promedio Paralelo: {sabana.promedioCurso} pts
            </span>
            {sabana.enAlertaCount > 0 && (
              <span className="stealth-badge badge-rose">
                <AlertTriangle size={12} /> {sabana.enAlertaCount} con materias observadas
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabla Sábana Consolidada Paginada */}
      <div className="table-responsive">
        <table className="stealth-table sabana-table">
          <thead>
            <tr>
              <th style={{ textAlign: 'center', width: '48px' }}>PUESTO</th>
              <th>ESTUDIANTE ({sabana.curso.id})</th>
              {sabana.materias.map((m) => (
                <th key={m.id} style={{ textAlign: 'center' }} title={m.nombre}>
                  {m.codigo.replace('-', '\n')}
                </th>
              ))}
              <th style={{ textAlign: 'center' }}>PROM.</th>
              <th style={{ textAlign: 'center' }}>OBS.</th>
              <th style={{ textAlign: 'center' }}>TUTORÍA / PDF</th>
            </tr>
          </thead>
          <tbody>
            {paginatedFilas.map((fila) => (
              <tr key={fila.estudiante.id} className={fila.reprobadasCount > 0 ? 'is-failing' : ''}>
                <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 800, color: fila.puesto <= 3 ? 'var(--amber-400)' : 'var(--text-muted)' }}>
                  #{fila.puesto}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
                    {fila.estudiante.apellidos}, {fila.estudiante.nombres}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--wine-300)' }}>
                    RUDE {fila.estudiante.rude}
                  </div>
                </td>

                {sabana.materias.map((m) => {
                  const nota = fila.notasPorMateria[m.id] ?? 0;
                  const color =
                    nota >= 51
                      ? 'var(--teal-300)'
                      : nota >= 40
                      ? 'var(--amber-400)'
                      : 'var(--rose-400)';
                  const bg =
                    nota >= 51
                      ? 'transparent'
                      : nota >= 40
                      ? 'rgba(245, 158, 11, 0.14)'
                      : 'rgba(244, 63, 94, 0.18)';

                  return (
                    <td
                      key={m.id}
                      style={{
                        textAlign: 'center',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: nota < 51 ? 800 : 600,
                        color,
                        background: bg
                      }}
                      title={`${m.nombre}: ${nota} pts`}
                    >
                      {nota}
                    </td>
                  );
                })}

                <td style={{ textAlign: 'center' }}>
                  <span
                    className={`grade-pill ${fila.promedio >= 51 ? 'approved' : 'risk'}`}
                    style={{ fontSize: '0.82rem', padding: '2px 8px', minWidth: '44px' }}
                  >
                    {fila.promedio}
                  </span>
                </td>

                <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
                  {fila.reprobadasCount === 0 ? (
                    <span style={{ color: 'var(--teal-400)' }}>0</span>
                  ) : (
                    <span className="stealth-badge badge-rose" style={{ padding: '2px 6px', fontSize: '0.65rem' }}>
                      {fila.reprobadasCount}
                    </span>
                  )}
                </td>

                <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'inline-flex', gap: '4px' }}>
                    <button
                      type="button"
                      className="btn-stealth btn-ghost btn-sm"
                      style={{ padding: '3px 7px', fontSize: '0.7rem' }}
                      onClick={() => openApreciacionModal(fila.estudiante)}
                      title="Redactar apreciación cualitativa de asesoría"
                    >
                      <MessageSquarePlus size={12} /> Obs.
                    </button>
                    <button
                      type="button"
                      className="btn-stealth btn-outline btn-sm"
                      style={{ padding: '3px 7px', fontSize: '0.7rem' }}
                      onClick={() => onNavigateToBoletin(fila.estudiante.id)}
                    >
                      <FileText size={12} /> Libreta
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PaginationControls
        totalItems={sabana.filas.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
        itemLabel="estudiantes del curso"
      />

      {/* Modal de Apreciación Cualitativa del Asesor */}
      <Modal
        isOpen={Boolean(apreciacionTarget)}
        onClose={() => setApreciacionTarget(null)}
        maxWidth="580px"
        title="Apreciación Cualitativa del Asesor de Curso"
        subtitle={apreciacionTarget ? `${apreciacionTarget.apellidos}, ${apreciacionTarget.nombres} • RUDE ${apreciacionTarget.rude}` : ''}
        footer={(
          <>
            <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={() => setApreciacionTarget(null)}>
              Cancelar
            </button>
            <button type="submit" form="apreciacionForm" className="btn-stealth btn-primary btn-sm">
              <Save size={14} /> Guardar Apreciación
            </button>
          </>
        )}
      >
        <form id="apreciacionForm" onSubmit={handleSaveApreciacion} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Esta observación formativa se incluirá automáticamente en la Libreta Escolar Oficial y en el archivo PDF generado.
          </p>
          <div className="stealth-form-group">
            <label className="stealth-label">Observación Pedagógica / Conductual</label>
            <textarea
              className="stealth-textarea"
              rows={4}
              maxLength={320}
              placeholder="Ej. Estudiante responsable y participativo; se recomienda reforzar práctica en Ciencias Exactas..."
              value={apreciacionTexto}
              onChange={(e) => setApreciacionTexto(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      <DocumentPreviewModal
        previewData={previewData}
        onClose={() => setPreviewData(null)}
        onShowToast={onShowToast}
      />
    </section>
  );
}
