import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  FileText,
  Edit3,
  Trash2,
  RotateCcw,
  AlertCircle,
  Archive,
  Upload,
  Download
} from 'lucide-react';
import {
  getEstudiantes,
  saveEstudiante,
  deleteEstudiante,
  restoreEstudiante,
  getCursos
} from '../services/storageService';
import Modal from '../components/common/Modal';
import ConfirmModal from '../components/common/ConfirmModal';
import PaginationControls from '../components/common/PaginationControls';

function validateStudentForm(formData) {
  const errors = {};
  const rude = (formData.rude || '').trim();
  if (!/^80730166[A-Za-z0-9]{4,12}$/.test(rude)) {
    errors.rude = 'Debe iniciar con el RUE 80730166 seguido de al menos 4 dígitos.';
  }

  const ci = (formData.ci || '').trim();
  if (ci && !/^\d{5,9}(-[A-Za-z0-9]{1,3})?$/.test(ci)) {
    errors.ci = 'Formato inválido. Ejemplo: 11827364-LP.';
  }

  const nameRegex = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]{3,60}$/;
  if (!nameRegex.test((formData.apellidos || '').trim())) {
    errors.apellidos = 'Ingresa apellidos válidos (mín. 3 letras, sin números).';
  }
  if (!nameRegex.test((formData.nombres || '').trim())) {
    errors.nombres = 'Ingresa nombres válidos (mín. 3 letras, sin números).';
  }

  if (!formData.fechaNacimiento) {
    errors.fechaNacimiento = 'La fecha de nacimiento es obligatoria.';
  } else {
    const year = Number(formData.fechaNacimiento.split('-')[0]);
    if (year < 2005 || year > 2016) {
      errors.fechaNacimiento = 'El año de nacimiento para Secundaria debe estar entre 2005 y 2016.';
    }
  }

  const tel = (formData.tutorTelefono || '').trim();
  if (tel && !/^[23467]\d{6,7}$/.test(tel)) {
    errors.tutorTelefono = 'Teléfono inválido en Bolivia (7 u 8 dígitos iniciando en 2,3,4,6 o 7).';
  }

  return errors;
}

export default function EstudiantesView({
  session,
  onNavigateToBoletin,
  onRefreshData,
  onShowToast
}) {
  const [modoPapelera, setModoPapelera] = useState(false);
  const [estudiantes, setEstudiantes] = useState([]);
  const [eliminadosCount, setEliminadosCount] = useState(0);
  const [cursos, setCursos] = useState([]);
  const [selectedGrado, setSelectedGrado] = useState('Todos');
  const [selectedCursoId, setSelectedCursoId] = useState('Todos');
  const [search, setSearch] = useState('');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modales CRUD & Confirmación & Importación CSV
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEst, setEditingEst] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null); // { tipo: 'delete'|'restore', est }

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvPreviewRows, setCsvPreviewRows] = useState([]);
  const [csvError, setCsvError] = useState('');

  const canWrite = session?.rol === 'SECRETARIA' || session?.rol === 'DIRECTOR';

  const [formData, setFormData] = useState({
    rude: '',
    ci: '',
    apellidos: '',
    nombres: '',
    cursoId: '4A',
    fechaNacimiento: '2010-05-15',
    genero: 'F',
    tutorNombre: '',
    tutorParentesco: 'Madre',
    tutorTelefono: '',
    estado: 'Efectivo'
  });

  const loadData = (verEliminados = modoPapelera) => {
    setEstudiantes(getEstudiantes('Todos', { soloEliminados: verEliminados }));
    setEliminadosCount(getEstudiantes('Todos', { soloEliminados: true }).length);
    setCursos(getCursos());
  };

  useEffect(() => {
    loadData(modoPapelera);
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modoPapelera]);

  const handleFieldChange = (field, value) => {
    const next = { ...formData, [field]: value };
    setFormData(next);
    setFormErrors(validateStudentForm(next));
    setSubmitError('');
  };

  const handleOpenCreate = () => {
    setEditingEst(null);
    setFormErrors({});
    setSubmitError('');
    const randomSeq = Math.floor(520 + Math.random() * 460);
    setFormData({
      rude: `807301662026${randomSeq}`,
      ci: '',
      apellidos: '',
      nombres: '',
      cursoId: selectedCursoId === 'Todos' ? '4A' : selectedCursoId,
      fechaNacimiento: '2010-05-15',
      genero: 'F',
      tutorNombre: '',
      tutorParentesco: 'Madre',
      tutorTelefono: '',
      estado: 'Efectivo'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (est) => {
    setEditingEst(est);
    setFormErrors({});
    setSubmitError('');
    setFormData({
      rude: est.rude,
      ci: est.ci || '',
      apellidos: est.apellidos,
      nombres: est.nombres,
      cursoId: est.cursoId,
      fechaNacimiento: est.fechaNacimiento || '2010-01-01',
      genero: est.genero || 'M',
      tutorNombre: est.tutorNombre || '',
      tutorParentesco: est.tutorParentesco || 'Padre/Madre',
      tutorTelefono: est.tutorTelefono || '',
      estado: est.estado || 'Efectivo'
    });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateStudentForm(formData);
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) {
      setSubmitError('Corrige los campos marcados en rojo antes de guardar.');
      return;
    }

    const res = saveEstudiante(
      {
        id: editingEst ? editingEst.id : null,
        ...formData
      },
      session
    );

    if (!res.ok) {
      setSubmitError(res.error);
      return;
    }

    setIsModalOpen(false);
    loadData();
    if (onRefreshData) onRefreshData();
    onShowToast(
      editingEst
        ? 'Ficha RUDE validada y actualizada.'
        : `Estudiante inscrito exitosamente en ${formData.cursoId}.`
    );
  };

  const executeConfirmAction = () => {
    if (!confirmTarget) return;
    if (confirmTarget.tipo === 'delete') {
      deleteEstudiante(confirmTarget.est.id, session, 'Traslado / Retiro Temporal');
      loadData();
      if (onRefreshData) onRefreshData();
      onShowToast(`Baja lógica aplicada a ${confirmTarget.est.apellidos} (conservado en historial).`);
    } else if (confirmTarget.tipo === 'restore') {
      restoreEstudiante(confirmTarget.est.id, session);
      loadData();
      if (onRefreshData) onRefreshData();
      onShowToast(`Registro RUDE de ${confirmTarget.est.apellidos} restaurado como Efectivo.`);
    }
    setConfirmTarget(null);
  };

  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvError('');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '');
      const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setCsvError('El archivo CSV debe incluir cabecera y al menos una fila de estudiante.');
        setCsvPreviewRows([]);
        return;
      }

      const validCursoIds = new Set(cursos.map(c => c.id));
      const parsed = lines.slice(1).map((line, index) => {
        const cols = line.split(/[,;]/).map(c => c.trim().replace(/^"|"$/g, ''));
        const rowObj = {
          lineNum: index + 2,
          rude: cols[0] || '',
          ci: cols[1] || '',
          apellidos: cols[2] || '',
          nombres: cols[3] || '',
          cursoId: (cols[4] || '4A').toUpperCase(),
          fechaNacimiento: cols[5] || '2010-05-15',
          genero: (cols[6] || 'M').toUpperCase() === 'F' ? 'F' : 'M',
          tutorNombre: cols[7] || '',
          tutorTelefono: cols[8] || ''
        };
        const errs = validateStudentForm(rowObj);
        if (!validCursoIds.has(rowObj.cursoId)) {
          errs.cursoId = `Paralelo ${rowObj.cursoId} inválido (1A–6C).`;
        }
        return { ...rowObj, isValid: Object.keys(errs).length === 0, errors: Object.values(errs) };
      });
      setCsvPreviewRows(parsed);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDownloadPlantillaCsv = () => {
    const sample =
      'rude,ci,apellidos,nombres,cursoId,fechaNacimiento,genero,tutorNombre,tutorTelefono\n' +
      '807301662026801,13991001-LP,Mendoza Rojas,Lucía Alejandra,4A,2010-06-12,F,Elena Rojas,71234567\n' +
      '807301662026802,13991002-LP,Salazar Nina,Mateo Andrés,4B,2010-09-03,M,Carlos Salazar,72345678\n';
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Plantilla_Padron_RUDE_LaMercedB.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmImportCsv = () => {
    const validRows = csvPreviewRows.filter(r => r.isValid);
    let imported = 0;
    validRows.forEach((r) => {
      const res = saveEstudiante({
        rude: r.rude,
        ci: r.ci,
        apellidos: r.apellidos,
        nombres: r.nombres,
        cursoId: r.cursoId,
        fechaNacimiento: r.fechaNacimiento,
        genero: r.genero,
        tutorNombre: r.tutorNombre,
        tutorTelefono: r.tutorTelefono,
        estado: 'Efectivo'
      }, session);
      if (res.ok) imported += 1;
    });
    setImportModalOpen(false);
    setCsvPreviewRows([]);
    loadData();
    if (onRefreshData) onRefreshData();
    onShowToast(`Importación masiva finalizada: ${imported} estudiante(s) incorporado(s).`);
  };

  const cursosVisibles = selectedGrado === 'Todos'
    ? cursos
    : cursos.filter(c => String(c.grado) === String(selectedGrado));

  const filtered = estudiantes.filter((e) => {
    const matchGrado = modoPapelera || selectedGrado === 'Todos' || e.cursoId.startsWith(String(selectedGrado));
    const matchCurso = modoPapelera || selectedCursoId === 'Todos' || e.cursoId === selectedCursoId;
    const text = `${e.apellidos} ${e.nombres} ${e.rude} ${e.ci}`.toLowerCase();
    return matchGrado && matchCurso && text.includes(search.toLowerCase());
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const renderError = (field) =>
    formErrors[field] ? (
      <span style={{ color: 'var(--rose-400)', fontSize: '0.73rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <AlertCircle size={12} /> {formErrors[field]}
      </span>
    ) : null;

  return (
    <section id="estudiantes" className="showcase-section animate-fade-in">
      <div className="showcase-section-header">
        <div>
          <h2><Users size={26} color="var(--wine-400)" /> Padrón Estudiantil RUDE — CRUD Paginado y Baja Lógica</h2>
          <p>
            Administración de estudiantes en los <strong>18 paralelos (1°A a 6°C)</strong> con paginación por filas,
            importación CSV, validaciones estrictas y <strong>eliminación lógica (Soft Delete)</strong>.
          </p>
        </div>

        <div className="showcase-row">
          <div className="stealth-tabs">
            <button
              type="button"
              className={`stealth-tab-btn ${!modoPapelera ? 'is-active' : ''}`}
              onClick={() => setModoPapelera(false)}
            >
              Activos
            </button>
            <button
              type="button"
              className={`stealth-tab-btn ${modoPapelera ? 'is-active' : ''}`}
              onClick={() => setModoPapelera(true)}
            >
              <Archive size={13} /> Bajas Lógicas ({eliminadosCount})
            </button>
          </div>

          {canWrite && !modoPapelera && (
            <>
              <button
                type="button"
                className="btn-stealth btn-outline btn-sm"
                onClick={() => {
                  setCsvPreviewRows([]);
                  setCsvError('');
                  setImportModalOpen(true);
                }}
              >
                <Upload size={14} /> Importar CSV
              </button>
              <button type="button" className="btn-stealth btn-primary btn-sm" onClick={handleOpenCreate}>
                <Plus size={15} /> Nuevo Estudiante (RUDE)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filtros */}
      <div className="card-stealth" style={{ padding: '16px 20px', gap: '14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
          {!modoPapelera && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>GRADO:</span>
                <div className="stealth-tabs">
                  {['Todos', '1', '2', '3', '4', '5', '6'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`stealth-tab-btn ${selectedGrado === g ? 'is-active' : ''}`}
                      style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                      onClick={() => {
                        setSelectedGrado(g);
                        setSelectedCursoId(g === 'Todos' ? 'Todos' : `${g}A`);
                        setCurrentPage(1);
                      }}
                    >
                      {g === 'Todos' ? 'Todos' : `${g}°`}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>PARALELO:</span>
                <select
                  className="stealth-select"
                  style={{ width: 'auto', minWidth: '195px' }}
                  value={selectedCursoId}
                  onChange={(e) => {
                    setSelectedCursoId(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="Todos">Todos ({cursosVisibles.length})</option>
                  {cursosVisibles.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div style={{ position: 'relative', minWidth: '250px', flex: 1, maxWidth: '380px' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="stealth-input"
              style={{ paddingLeft: '36px' }}
              placeholder="Buscar por RUDE, apellidos, nombres o CI..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {/* Tabla Paginada */}
      <div className="table-responsive">
        <table className="stealth-table">
          <thead>
            <tr>
              <th style={{ width: '44px' }}>N°</th>
              <th>CÓDIGO RUDE</th>
              <th>APELLIDOS Y NOMBRES</th>
              <th style={{ textAlign: 'center' }}>CURSO</th>
              <th>{modoPapelera ? 'FECHA BAJA LÓGICA (deleted_at)' : 'FECHA NAC.'}</th>
              <th>APODERADO / TELÉFONO</th>
              <th style={{ textAlign: 'center' }}>ESTADO</th>
              <th style={{ textAlign: 'center' }}>ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRows.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)' }}>
                  {modoPapelera
                    ? 'No existen registros con baja lógica actualmente.'
                    : 'No se encontraron estudiantes activos con ese filtro.'}
                </td>
              </tr>
            ) : (
              paginatedRows.map((est, idx) => (
                <tr key={est.id} className={est.eliminadoLogico ? 'is-failing' : ''}>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    {(safePage - 1) * pageSize + idx + 1}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--wine-300)', fontSize: '0.82rem' }}>
                    {est.rude}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
                      {est.apellidos}, {est.nombres}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                      CI: {est.ci || 'S/D'} • Género: {est.genero}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="stealth-badge badge-wine">{est.cursoId}</span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                    {modoPapelera ? (
                      <span style={{ color: 'var(--rose-300)' }}>{est.deletedAt || 'Registrado'}</span>
                    ) : (
                      est.fechaNacimiento
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-heading)' }}>{est.tutorNombre || 'Sin registro'}</div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Tel: {est.tutorTelefono || '—'}</div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`stealth-badge ${est.eliminadoLogico ? 'badge-rose' : 'badge-teal'}`} style={{ fontSize: '0.65rem' }}>
                      {est.eliminadoLogico ? 'BAJA LÓGICA' : 'EFECTIVO'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                      {!est.eliminadoLogico ? (
                        <>
                          <button
                            type="button"
                            className="btn-stealth btn-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.7rem' }}
                            onClick={() => onNavigateToBoletin(est.id)}
                          >
                            <FileText size={12} /> PDF
                          </button>
                          {canWrite && (
                            <>
                              <button
                                type="button"
                                className="btn-stealth btn-ghost btn-icon btn-sm"
                                style={{ width: '30px', height: '30px' }}
                                onClick={() => handleOpenEdit(est)}
                                title="Editar"
                              >
                                <Edit3 size={13} />
                              </button>
                              <button
                                type="button"
                                className="btn-stealth btn-ghost btn-icon btn-sm"
                                style={{ width: '30px', height: '30px', color: 'var(--rose-400)' }}
                                onClick={() => setConfirmTarget({ tipo: 'delete', est })}
                                title="Eliminación Lógica (Soft Delete)"
                              >
                                <Trash2 size={13} />
                              </button>
                            </>
                          )}
                        </>
                      ) : (
                        canWrite && (
                          <button
                            type="button"
                            className="btn-stealth btn-teal btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                            onClick={() => setConfirmTarget({ tipo: 'restore', est })}
                          >
                            <RotateCcw size={12} /> Restaurar
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <PaginationControls
        totalItems={filtered.length}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
        itemLabel="estudiantes"
      />

      {/* Modal Confirmación Propio (Baja Lógica / Restauración) */}
      <ConfirmModal
        isOpen={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={executeConfirmAction}
        variant={confirmTarget?.tipo === 'delete' ? 'danger' : 'primary'}
        title={
          confirmTarget?.tipo === 'delete'
            ? 'Confirmar Eliminación Lógica (Soft Delete)'
            : 'Confirmar Restauración RUDE'
        }
        message={
          confirmTarget?.tipo === 'delete'
            ? `¿Deseas aplicar baja lógica a ${confirmTarget?.est?.apellidos}, ${confirmTarget?.est?.nombres}?`
            : `¿Restaurar a ${confirmTarget?.est?.apellidos}, ${confirmTarget?.est?.nombres} como estudiante Efectivo?`
        }
        detail={
          confirmTarget?.tipo === 'delete'
            ? `RUDE ${confirmTarget?.est?.rude} (${confirmTarget?.est?.cursoId}). El registro no se eliminará físicamente y conservará sus calificaciones históricas.`
            : `El estudiante volverá a aparecer en las planillas y centralizadores del paralelo ${confirmTarget?.est?.cursoId}.`
        }
        confirmLabel={confirmTarget?.tipo === 'delete' ? 'Sí, Aplicar Baja Lógica' : 'Sí, Restaurar'}
      />

      {/* Modal Importación Masiva CSV */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        maxWidth="760px"
        title="Importación Masiva de Estudiantes RUDE (CSV)"
        subtitle="Carga por lotes validada para los 18 paralelos (1A–6C)"
        footer={(
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '8px' }}>
            <button type="button" className="btn-stealth btn-outline btn-sm" onClick={handleDownloadPlantillaCsv}>
              <Download size={14} /> Descargar Plantilla CSV
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={() => setImportModalOpen(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="btn-stealth btn-teal btn-sm"
                disabled={csvPreviewRows.filter(r => r.isValid).length === 0}
                onClick={handleConfirmImportCsv}
              >
                Importar ({csvPreviewRows.filter(r => r.isValid).length} válidos)
              </button>
            </div>
          </div>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Columnas esperadas: <code>rude,ci,apellidos,nombres,cursoId,fechaNacimiento,genero,tutorNombre,tutorTelefono</code>.
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            className="stealth-input"
            onChange={handleCsvFileUpload}
          />
          {csvError && (
            <div style={{ color: 'var(--rose-400)', fontSize: '0.8rem' }}>{csvError}</div>
          )}
          {csvPreviewRows.length > 0 && (
            <div className="table-responsive" style={{ maxHeight: '280px' }}>
              <table className="stealth-table" style={{ fontSize: '0.76rem' }}>
                <thead>
                  <tr>
                    <th>Línea</th>
                    <th>RUDE</th>
                    <th>Apellidos y Nombres</th>
                    <th>Paralelo</th>
                    <th>Validación</th>
                  </tr>
                </thead>
                <tbody>
                  {csvPreviewRows.map((r) => (
                    <tr key={r.lineNum} className={!r.isValid ? 'is-failing' : ''}>
                      <td>{r.lineNum}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{r.rude}</td>
                      <td>{r.apellidos}, {r.nombres}</td>
                      <td>{r.cursoId}</td>
                      <td>
                        {r.isValid ? (
                          <span className="stealth-badge badge-teal" style={{ fontSize: '0.62rem' }}>VÁLIDO</span>
                        ) : (
                          <span className="stealth-badge badge-rose" style={{ fontSize: '0.62rem' }} title={r.errors.join(' ')}>
                            ERROR ({r.errors[0]})
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Modal>

      {/* Modal Crear / Editar Estudiante */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEst ? 'Editar Ficha RUDE (Validada)' : 'Registrar Estudiante en Padrón RUDE'}
        subtitle="Validaciones activas en todos los campos • U.E. La Merced B (RUE 80730166)"
        footer={(
          <>
            <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={() => setIsModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" form="rudeForm" className="btn-stealth btn-primary btn-sm">
              Validar y Guardar
            </button>
          </>
        )}
      >
        <form id="rudeForm" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {submitError && (
            <div style={{ background: 'rgba(244,63,94,0.14)', border: '1px solid var(--rose-500)', borderRadius: '6px', padding: '8px 12px', color: 'var(--rose-400)', fontSize: '0.8rem' }}>
              {submitError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Código RUDE Oficial *</label>
              <input
                type="text"
                className="stealth-input"
                style={{ borderColor: formErrors.rude ? 'var(--rose-500)' : undefined }}
                value={formData.rude}
                onChange={(e) => handleFieldChange('rude', e.target.value)}
                required
              />
              {renderError('rude')}
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Cédula de Identidad (CI)</label>
              <input
                type="text"
                className="stealth-input"
                style={{ borderColor: formErrors.ci ? 'var(--rose-500)' : undefined }}
                placeholder="11827364-LP"
                value={formData.ci}
                onChange={(e) => handleFieldChange('ci', e.target.value)}
              />
              {renderError('ci')}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Apellidos *</label>
              <input
                type="text"
                className="stealth-input"
                style={{ borderColor: formErrors.apellidos ? 'var(--rose-500)' : undefined }}
                placeholder="Condori Mamani"
                value={formData.apellidos}
                onChange={(e) => handleFieldChange('apellidos', e.target.value)}
                required
              />
              {renderError('apellidos')}
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Nombres *</label>
              <input
                type="text"
                className="stealth-input"
                style={{ borderColor: formErrors.nombres ? 'var(--rose-500)' : undefined }}
                placeholder="Erika Belén"
                value={formData.nombres}
                onChange={(e) => handleFieldChange('nombres', e.target.value)}
                required
              />
              {renderError('nombres')}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Curso (1A–6C) *</label>
              <select
                className="stealth-select"
                value={formData.cursoId}
                onChange={(e) => handleFieldChange('cursoId', e.target.value)}
              >
                {cursos.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Fecha Nacimiento *</label>
              <input
                type="date"
                className="stealth-input"
                style={{ borderColor: formErrors.fechaNacimiento ? 'var(--rose-500)' : undefined }}
                value={formData.fechaNacimiento}
                onChange={(e) => handleFieldChange('fechaNacimiento', e.target.value)}
                required
              />
              {renderError('fechaNacimiento')}
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Género</label>
              <select
                className="stealth-select"
                value={formData.genero}
                onChange={(e) => handleFieldChange('genero', e.target.value)}
              >
                <option value="F">Femenino</option>
                <option value="M">Masculino</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Padre / Madre o Tutor</label>
              <input
                type="text"
                className="stealth-input"
                placeholder="Rosario Mamani"
                value={formData.tutorNombre}
                onChange={(e) => handleFieldChange('tutorNombre', e.target.value)}
              />
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Teléfono de Contacto</label>
              <input
                type="text"
                className="stealth-input"
                style={{ borderColor: formErrors.tutorTelefono ? 'var(--rose-500)' : undefined }}
                placeholder="72039485"
                value={formData.tutorTelefono}
                onChange={(e) => handleFieldChange('tutorTelefono', e.target.value)}
              />
              {renderError('tutorTelefono')}
            </div>
          </div>
        </form>
      </Modal>
    </section>
  );
}
