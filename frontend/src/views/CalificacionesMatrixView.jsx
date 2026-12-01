import React, { useState, useEffect, useMemo } from 'react';
import {
  Table2,
  Search,
  Download,
  Save,
  FileText,
  AlertTriangle,
  CheckCircle,
  Lock,
  Unlock,
  UserCheck,
  ShieldCheck
} from 'lucide-react';
import {
  getCursos,
  getMaterias,
  getDocentes,
  getPlanillaCursoMateria,
  actualizarNotaEnVivo,
  guardarPlanillaCursoMateria
} from '../services/storageService';
import DocumentPreviewModal from '../components/common/DocumentPreviewModal';
import PaginationControls from '../components/common/PaginationControls';
import ConfirmModal from '../components/common/ConfirmModal';

export default function CalificacionesMatrixView({
  activeTrimestre,
  setActiveTrimestre,
  cierresTrimestre,
  session,
  onToggleCierre,
  onNavigateToBoletin,
  onRefreshData,
  onShowToast
}) {
  const todosCursos = getCursos();
  const todasMaterias = getMaterias();
  const docentes = getDocentes();

  // Restricción RBAC: DOCENTE y ASESOR (en su cuaderno docente) solo ven su carga asignada
  const docenteActual = useMemo(() => {
    if (session?.docenteId) {
      return docentes.find(d => d.id === session.docenteId) || null;
    }
    return null;
  }, [session, docentes]);

  const cursosPermitidos = useMemo(() => {
    if (session?.rol === 'DIRECTOR') return todosCursos;
    if (docenteActual?.cursosAsignados?.length) {
      return todosCursos.filter(c => docenteActual.cursosAsignados.includes(c.id));
    }
    return todosCursos;
  }, [session, docenteActual, todosCursos]);

  const materiasPermitidas = useMemo(() => {
    if (session?.rol === 'DIRECTOR') return todasMaterias;
    if (docenteActual?.materiasAsignadas?.length) {
      return todasMaterias.filter(m => docenteActual.materiasAsignadas.includes(m.id));
    }
    return todasMaterias;
  }, [session, docenteActual, todasMaterias]);

  const [selectedCurso, setSelectedCurso] = useState('4A');
  const [selectedMateria, setSelectedMateria] = useState('MAT-07');
  const [searchTerm, setSearchTerm] = useState('');
  const [rows, setRows] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [previewData, setPreviewData] = useState(null);
  const [confirmReopenOpen, setConfirmReopenOpen] = useState(false);

  // Sincronizar curso/materia válidos al cambiar de rol
  useEffect(() => {
    if (cursosPermitidos.length > 0 && !cursosPermitidos.some(c => c.id === selectedCurso)) {
      const prefer4A = cursosPermitidos.find(c => c.id === '4A');
      setSelectedCurso(prefer4A ? '4A' : cursosPermitidos[0].id);
    }
    if (materiasPermitidas.length > 0 && !materiasPermitidas.some(m => m.id === selectedMateria)) {
      const preferMat = materiasPermitidas.find(m => m.id === 'MAT-07');
      setSelectedMateria(preferMat ? 'MAT-07' : materiasPermitidas[0].id);
    }
  }, [cursosPermitidos, materiasPermitidas, selectedCurso, selectedMateria]);

  // Cargar planilla cuando cambia curso, materia o trimestre
  useEffect(() => {
    if (!selectedCurso || !selectedMateria) return;
    setRows(getPlanillaCursoMateria(selectedCurso, selectedMateria, activeTrimestre));
    setDirty(false);
  }, [selectedCurso, selectedMateria, activeTrimestre]);

  const cierreActual = cierresTrimestre?.[activeTrimestre];
  const isLocked = Boolean(cierreActual?.cerrado);
  const canSeeBoletinBtn = session?.rol === 'DIRECTOR' || session?.rol === 'SECRETARIA';

  const handleGradeChange = (estudianteId, field, rawVal, maxVal) => {
    if (isLocked) return;
    const clamped = Math.max(0, Math.min(maxVal, Math.round(Number(rawVal) || 0)));
    setRows((prev) =>
      prev.map((r) => {
        if (r.estudianteId !== estudianteId) return r;
        const updated = { ...r, [field]: clamped };
        updated.notaFinal = updated.saber + updated.hacer + updated.serDecidir + updated.auto;
        actualizarNotaEnVivo(selectedCurso, selectedMateria, activeTrimestre, updated);
        return updated;
      })
    );
    setDirty(true);
    if (onRefreshData) onRefreshData();
  };

  const handleSavePlanilla = () => {
    const res = guardarPlanillaCursoMateria(selectedCurso, selectedMateria, activeTrimestre, rows, session);
    if (!res.ok) {
      onShowToast(res.error);
      return;
    }
    setDirty(false);
    if (onRefreshData) onRefreshData();
    onShowToast(
      res.cambiosCount > 0
        ? `Cuaderno guardado (${res.cambiosCount} nota(s) actualizada(s) y auditada(s)).`
        : 'Planilla verificada sin cambios pendientes.'
    );
  };

  const filteredRows = rows.filter(
    (r) =>
      r.nombreCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.rude.includes(searchTerm)
  );
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const notasFinales = filteredRows.map(r => r.notaFinal);
  const promedioPlanilla = notasFinales.length > 0
    ? (notasFinales.reduce((a, b) => a + b, 0) / notasFinales.length).toFixed(1)
    : '0.0';
  const aprobadosCount = notasFinales.filter(n => n >= 51).length;
  const riesgoCount = notasFinales.filter(n => n >= 40 && n <= 50).length;
  const reprobadosTotal = notasFinales.filter(n => n < 51).length;

  const materiaObj = todasMaterias.find(m => m.id === selectedMateria);

  const handleExportCSV = () => {
    const headers = [
      'N°', 'RUDE', 'Apellidos y Nombres', 'Curso', 'Trimestre',
      'Saber (35)', 'Hacer (35)', 'Ser-Decidir (20)', 'Auto (10)', 'Nota Final', 'Condición'
    ];
    const tableRows = [];
    let csv = headers.join(',') + '\n';
    filteredRows.forEach((r, idx) => {
      const cond = r.notaFinal >= 51 ? 'APROBADO' : r.notaFinal >= 40 ? 'REPROBADO (RIESGO 40-50)' : 'REPROBADO';
      tableRows.push([
        idx + 1, r.rude, r.nombreCompleto, selectedCurso, activeTrimestre,
        r.saber, r.hacer, r.serDecidir, r.auto, r.notaFinal, cond
      ]);
      csv += `${idx + 1},${r.rude},"${r.nombreCompleto}",${selectedCurso},${activeTrimestre},${r.saber},${r.hacer},${r.serDecidir},${r.auto},${r.notaFinal},${cond}\n`;
    });

    const filename = `Cuaderno_MercedB_${selectedCurso}_${materiaObj?.codigo || selectedMateria}_${activeTrimestre}.csv`;
    setPreviewData({
      mode: 'csv',
      title: `Vista Previa — Planilla ${selectedCurso} (${materiaObj?.codigo || selectedMateria} • ${activeTrimestre})`,
      filename,
      headers,
      rows: tableRows,
      csvText: csv,
      onDownload: () => {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
      }
    });
  };

  return (
    <section id="matriz" className="showcase-section animate-fade-in">
      {/* Encabezado */}
      <div className="showcase-section-header">
        <div>
          <h2><Table2 size={26} color="var(--wine-400)" /> Cuaderno Pedagógico Digital — Calificaciones Trimestrales</h2>
          <p>
            Registro ministerial sobre <strong>100 puntos</strong>: Saber (<code>0–35</code>), Hacer (<code>0–35</code>),
            Ser-Decidir (<code>0–20</code>) y Autoevaluación (<code>0–10</code>). Aprobación desde <strong>51 pts</strong>.
          </p>
        </div>

        <div className="showcase-row">
          {session?.rol !== 'DIRECTOR' && (
            <span className="stealth-badge badge-wine">
              <ShieldCheck size={12} /> SOLO CARGA HORARIA ASIGNADA
            </span>
          )}
          <button type="button" className="btn-stealth btn-outline btn-sm" onClick={handleExportCSV}>
            <Download size={14} /> Exportar CSV
          </button>
          <button
            type="button"
            disabled={isLocked}
            className={`btn-stealth btn-sm ${dirty ? 'btn-teal' : 'btn-primary'}`}
            style={{ opacity: isLocked ? 0.55 : 1, cursor: isLocked ? 'not-allowed' : 'pointer' }}
            onClick={handleSavePlanilla}
          >
            <Save size={14} /> {dirty ? 'Guardar Cambios (*)' : 'Guardar Calificaciones'}
          </button>
        </div>
      </div>

      {/* Banner de Cierre Trimestral */}
      {isLocked && (
        <div className="lock-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={18} color="var(--amber-400)" />
            <div style={{ fontSize: '0.85rem' }}>
              <strong style={{ color: 'var(--amber-400)' }}>
                {cierreActual.nombre} ({activeTrimestre}) CERRADO Y PUBLICADO POR DIRECCIÓN:
              </strong>{' '}
              <span style={{ color: 'var(--text-body)' }}>
                La edición docente está bloqueada y las notas ya son visibles en el Portal Estudiantil.
                (Puedes cambiar a <strong>T2</strong> o <strong>T3</strong> para editar calificaciones abiertas).
              </span>
            </div>
          </div>

          {session?.rol === 'DIRECTOR' && (
            <button
              type="button"
              className="btn-stealth btn-outline btn-sm"
              onClick={() => setConfirmReopenOpen(true)}
            >
              <Unlock size={13} /> Reabrir {activeTrimestre} (Solo Director)
            </button>
          )}
        </div>
      )}

      {/* Barra de Filtros */}
      <div className="card-stealth" style={{ padding: '16px 20px', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '14px' }}>
          {/* Selector Paralelo Secundaria */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>PARALELO:</span>
            <select
              className="stealth-select"
              style={{ width: 'auto', minWidth: '205px' }}
              value={selectedCurso}
              onChange={(e) => setSelectedCurso(e.target.value)}
            >
              {cursosPermitidos.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          {/* Selector Asignatura Humanística */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '260px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>ASIGNATURA:</span>
            <select
              className="stealth-select"
              value={selectedMateria}
              onChange={(e) => setSelectedMateria(e.target.value)}
            >
              {materiasPermitidas.map((m) => (
                <option key={m.id} value={m.id}>{m.codigo} — {m.nombre}</option>
              ))}
            </select>
          </div>

          {/* Selector Trimestral */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--wine-300)' }}>TRIMESTRE:</span>
            <div className="nav-trimester-toggle">
              {['T1', 'T2', 'T3'].map((t) => (
                <button
                  type="button"
                  key={t}
                  className={`nav-trimester-btn ${activeTrimestre === t ? 'is-active' : ''}`}
                  onClick={() => setActiveTrimestre(t)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                >
                  {cierresTrimestre?.[t]?.cerrado && <Lock size={10} />}
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Buscador y KPIs de Aula */}
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px', paddingTop: '10px', borderTop: '1px solid var(--wine-900)' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px', maxWidth: '400px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="stealth-input"
              style={{ paddingLeft: '38px' }}
              placeholder="Filtrar alumno por apellidos, nombres o RUDE..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="stealth-badge badge-teal">
              <UserCheck size={12} /> {aprobadosCount} Aprobados (&ge;51)
            </span>
            {riesgoCount > 0 && (
              <span className="stealth-badge badge-amber">
                <AlertTriangle size={12} /> {riesgoCount} Riesgo (40–50)
              </span>
            )}
            {reprobadosTotal > 0 && (
              <span className="stealth-badge badge-rose">
                {reprobadosTotal} Reprobados (&lt;51)
              </span>
            )}
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Promedio Curso: <strong style={{ color: 'var(--wine-200)', fontFamily: 'var(--font-mono)' }}>{promedioPlanilla} pts</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Tabla Matricial */}
      <div className="table-responsive">
        <table className="stealth-table">
          <thead>
            <tr>
              <th style={{ width: '42px' }}>N°</th>
              <th>CÓDIGO RUDE</th>
              <th>ESTUDIANTE ({selectedCurso})</th>
              <th style={{ textAlign: 'center', width: '92px' }}>
                SABER<br />
                <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>0 A 35</span>
              </th>
              <th style={{ textAlign: 'center', width: '92px' }}>
                HACER<br />
                <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>0 A 35</span>
              </th>
              <th style={{ textAlign: 'center', width: '100px' }}>
                SER-DECIDIR<br />
                <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>0 A 20</span>
              </th>
              <th style={{ textAlign: 'center', width: '92px' }}>
                AUTOEVAL.<br />
                <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>0 A 10</span>
              </th>
              <th style={{ textAlign: 'center', width: '96px' }}>
                NOTA {activeTrimestre}<br />
                <span style={{ fontSize: '0.66rem', color: 'var(--wine-400)' }}>100 PTS</span>
              </th>
              <th style={{ textAlign: 'center', width: '150px' }}>CONDICIÓN</th>
              {canSeeBoletinBtn && <th style={{ textAlign: 'center', width: '100px' }}>LIBRETA</th>}
            </tr>
          </thead>
          <tbody>
            {paginatedRows.map((est, idx) => {
              const notaFinal = est.notaFinal;
              const isApproved = notaFinal >= 51;
              const isRisk = notaFinal >= 40 && notaFinal <= 50;

              return (
                <tr key={est.estudianteId} className={!isApproved ? 'is-failing' : ''}>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    {(safePage - 1) * pageSize + idx + 1}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--wine-300)' }}>{est.rude}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{est.nombreCompleto}</td>

                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      disabled={isLocked}
                      min="0"
                      max="35"
                      value={est.saber}
                      onChange={(e) => handleGradeChange(est.estudianteId, 'saber', e.target.value, 35)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      disabled={isLocked}
                      min="0"
                      max="35"
                      value={est.hacer}
                      onChange={(e) => handleGradeChange(est.estudianteId, 'hacer', e.target.value, 35)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      disabled={isLocked}
                      min="0"
                      max="20"
                      value={est.serDecidir}
                      onChange={(e) => handleGradeChange(est.estudianteId, 'serDecidir', e.target.value, 20)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      disabled={isLocked}
                      min="0"
                      max="10"
                      value={est.auto}
                      onChange={(e) => handleGradeChange(est.estudianteId, 'auto', e.target.value, 10)}
                    />
                  </td>

                  <td style={{ textAlign: 'center' }}>
                    <span className={`grade-pill ${isApproved ? 'approved' : isRisk ? 'risk' : 'failed'}`}>
                      {notaFinal}
                    </span>
                  </td>

                  <td style={{ textAlign: 'center' }}>
                    {isApproved ? (
                      <span className="stealth-badge badge-teal" style={{ fontSize: '0.66rem' }}>
                        <CheckCircle size={11} /> APROBADO
                      </span>
                    ) : isRisk ? (
                      <span className="stealth-badge badge-amber" style={{ fontSize: '0.66rem' }}>
                        <AlertTriangle size={11} /> RIESGO (40–50)
                      </span>
                    ) : (
                      <span className="stealth-badge badge-rose" style={{ fontSize: '0.66rem' }}>
                        <AlertTriangle size={11} /> REPROBADO
                      </span>
                    )}
                  </td>

                  {canSeeBoletinBtn && (
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="btn-stealth btn-ghost btn-sm"
                        style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                        onClick={() => onNavigateToBoletin(est.estudianteId)}
                      >
                        <FileText size={13} /> Ver
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <PaginationControls
        totalItems={filteredRows.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
        itemLabel="estudiantes"
      />

      <DocumentPreviewModal
        previewData={previewData}
        onClose={() => setPreviewData(null)}
        onShowToast={onShowToast}
      />

      <ConfirmModal
        isOpen={confirmReopenOpen}
        onClose={() => setConfirmReopenOpen(false)}
        variant="warning"
        title={`Reabrir Trimestre ${activeTrimestre}`}
        message={`¿Autorizar la reapertura excepcional del periodo ${activeTrimestre}?`}
        detail="Los docentes asignados podrán volver a modificar calificaciones de este trimestre y dejará de estar cerrado."
        confirmLabel={`Sí, Reabrir ${activeTrimestre}`}
        onConfirm={() => onToggleCierre(activeTrimestre, false)}
      />
    </section>
  );
}
