import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Plus,
  Search,
  UserCheck,
  Edit3,
  Trash2,
  RotateCcw,
  Mail,
  Phone,
  BookOpen,
  Users,
  Archive
} from 'lucide-react';
import {
  getDocentes,
  saveDocente,
  deleteDocente,
  restoreDocente,
  getCursos,
  getMaterias,
  updateCursoAsesores
} from '../services/storageService';
import Modal from '../components/common/Modal';
import ConfirmModal from '../components/common/ConfirmModal';

export default function DocentesView({ session, onRefreshData, onShowToast }) {
  const [subTab, setSubTab] = useState('asesorias'); // 'asesorias' | 'plantel' | 'bajas'
  const [docentes, setDocentes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [search, setSearch] = useState('');
  const [docError, setDocError] = useState('');
  const [confirmDocTarget, setConfirmDocTarget] = useState(null);

  // Modal de asesorías por paralelo
  const [editingCursoAsesoria, setEditingCursoAsesoria] = useState(null);
  const [asesor1, setAsesor1] = useState('');
  const [asesor2, setAsesor2] = useState('');

  // Modal de docente
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [docForm, setDocForm] = useState({
    ci: '',
    rda: '',
    nombres: '',
    apellidos: '',
    especialidad: '',
    email: '',
    telefono: '',
    cargaHoraria: 88,
    materiasAsignadas: ['MAT-07'],
    cursosAsignados: ['4A']
  });

  const loadData = () => {
    setDocentes(getDocentes({ incluirEliminados: true }));
    setCursos(getCursos());
    setMaterias(getMaterias());
  };

  useEffect(() => {
    loadData();
  }, []);

  const docentesActivos = docentes.filter(d => !d.eliminadoLogico);
  const docentesBaja = docentes.filter(d => Boolean(d.eliminadoLogico));

  const openAsesoriaModal = (curso) => {
    setEditingCursoAsesoria(curso);
    setAsesor1(curso.asesoresIds?.[0] || '');
    setAsesor2(curso.asesoresIds?.[1] || '');
  };

  const handleSaveAsesoria = (e) => {
    e.preventDefault();
    if (!editingCursoAsesoria) return;
    if (asesor1 && asesor2 && asesor1 === asesor2) {
      onShowToast('Selecciona dos docentes distintos para co-asesoría o deja el 2° tutor vacío.');
      return;
    }
    const ids = [asesor1, asesor2].filter(Boolean);
    const res = updateCursoAsesores(editingCursoAsesoria.id, ids, session);
    if (!res.ok) {
      onShowToast(res.error);
      return;
    }
    setEditingCursoAsesoria(null);
    loadData();
    if (onRefreshData) onRefreshData();
    onShowToast(`Asesoría de ${editingCursoAsesoria.nombre} actualizada (${ids.length}/2 tutores).`);
  };

  const openCreateDocente = () => {
    setEditingDoc(null);
    setDocError('');
    setDocForm({
      ci: '',
      rda: String(Math.floor(1050000 + Math.random() * 90000)),
      nombres: '',
      apellidos: '',
      especialidad: '',
      email: '',
      telefono: '',
      cargaHoraria: 88,
      materiasAsignadas: ['MAT-07'],
      cursosAsignados: ['4A', '4B']
    });
    setIsDocModalOpen(true);
  };

  const openEditDocente = (d) => {
    setEditingDoc(d);
    setDocError('');
    setDocForm({
      ci: d.ci,
      rda: d.rda || '',
      nombres: d.nombres,
      apellidos: d.apellidos,
      especialidad: d.especialidad,
      email: d.email || '',
      telefono: d.telefono || '',
      cargaHoraria: d.cargaHoraria || 88,
      materiasAsignadas: d.materiasAsignadas || [],
      cursosAsignados: d.cursosAsignados || []
    });
    setIsDocModalOpen(true);
  };

  const toggleArrayItem = (arr, item) =>
    arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item];

  const handleSaveDocente = (e) => {
    e.preventDefault();
    setDocError('');

    if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]{3,}$/.test(docForm.nombres.trim()) ||
        !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'-]{3,}$/.test(docForm.apellidos.trim())) {
      setDocError('Nombres y apellidos deben tener mínimo 3 letras sin dígitos.');
      return;
    }
    if (!/^\d{5,9}(-[A-Za-z0-9]{1,3})?$/.test(docForm.ci.trim())) {
      setDocError('Formato de CI inválido (ejemplo: 6048123-LP).');
      return;
    }
    if (docForm.telefono && !/^[23467]\d{6,7}$/.test(docForm.telefono.trim())) {
      setDocError('Teléfono inválido (debe tener 7 u 8 dígitos).');
      return;
    }
    if (docForm.materiasAsignadas.length === 0 || docForm.cursosAsignados.length === 0) {
      setDocError('Selecciona al menos una materia y un paralelo de carga horaria.');
      return;
    }

    saveDocente(
      {
        id: editingDoc ? editingDoc.id : null,
        ...docForm
      },
      session
    );
    setIsDocModalOpen(false);
    loadData();
    if (onRefreshData) onRefreshData();
    onShowToast(editingDoc ? 'Ficha docente validada y actualizada.' : 'Nuevo docente incorporado al plantel.');
  };

  const handleSoftDeleteDoc = (d) => {
    setConfirmDocTarget({ tipo: 'delete', docente: d });
  };

  const handleRestoreDoc = (d) => {
    setConfirmDocTarget({ tipo: 'restore', docente: d });
  };

  const executeConfirmDoc = () => {
    if (!confirmDocTarget) return;
    const d = confirmDocTarget.docente;
    if (confirmDocTarget.tipo === 'delete') {
      deleteDocente(d.id, session);
      loadData();
      if (onRefreshData) onRefreshData();
      onShowToast('Baja lógica aplicada al docente (conservado en historial).');
    } else {
      restoreDocente(d.id, session);
      loadData();
      if (onRefreshData) onRefreshData();
      onShowToast(`Docente Prof. ${d.nombres} ${d.apellidos} reactivado.`);
    }
    setConfirmDocTarget(null);
  };

  const listToFilter = subTab === 'bajas' ? docentesBaja : docentesActivos;
  const filteredDocentes = listToFilter.filter((d) =>
    `${d.nombres} ${d.apellidos} ${d.ci} ${d.especialidad}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section id="docentes" className="showcase-section animate-fade-in">
      <div className="showcase-section-header">
        <div>
          <h2><GraduationCap size={26} color="var(--wine-400)" /> Plantel Docente, Carga Horaria y Asesorías (1–2 Tutores)</h2>
          <p>
            Administración de profesores con <strong>eliminación lógica</strong>, carga horaria y designación de
            <strong> 1 o hasta 2 docentes asesores</strong> en cada paralelo (<code>1°A</code> a <code>6°C</code>).
          </p>
        </div>

        <div className="showcase-row">
          <div className="stealth-tabs">
            <button
              type="button"
              className={`stealth-tab-btn ${subTab === 'asesorias' ? 'is-active' : ''}`}
              onClick={() => setSubTab('asesorias')}
            >
              <UserCheck size={14} /> Asesorías (18)
            </button>
            <button
              type="button"
              className={`stealth-tab-btn ${subTab === 'plantel' ? 'is-active' : ''}`}
              onClick={() => setSubTab('plantel')}
            >
              <Users size={14} /> Activos ({docentesActivos.length})
            </button>
            <button
              type="button"
              className={`stealth-tab-btn ${subTab === 'bajas' ? 'is-active' : ''}`}
              onClick={() => setSubTab('bajas')}
            >
              <Archive size={14} /> Bajas Lógicas ({docentesBaja.length})
            </button>
          </div>

          {subTab === 'plantel' && (
            <button type="button" className="btn-stealth btn-primary btn-sm" onClick={openCreateDocente}>
              <Plus size={14} /> Incorporar Docente
            </button>
          )}
        </div>
      </div>

      {/* SUBTAB 1: MAPA DE 18 PARALELOS Y SUS 1–2 ASESORES */}
      {subTab === 'asesorias' && (
        <div className="showcase-grid-3">
          {cursos.map((curso) => {
            const tutores = (curso.asesoresIds || [])
              .map(id => docentes.find(d => d.id === id))
              .filter(Boolean);

            return (
              <div key={curso.id} className="card-stealth" style={{ padding: '18px 20px', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className="stealth-badge badge-wine" style={{ marginRight: '8px' }}>{curso.id}</span>
                    <strong style={{ color: 'var(--text-heading)', fontSize: '0.96rem' }}>{curso.nombre}</strong>
                  </div>
                  <span className={`stealth-badge ${tutores.length === 2 ? 'badge-amber' : 'badge-teal'}`} style={{ fontSize: '0.64rem' }}>
                    {tutores.length}/2 ASESORES
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minHeight: '66px' }}>
                  {tutores.length === 0 ? (
                    <span style={{ fontSize: '0.8rem', color: 'var(--rose-400)' }}>Sin asesor asignado</span>
                  ) : (
                    tutores.map((t, i) => (
                      <div
                        key={t.id}
                        style={{
                          background: 'var(--bg-nested)',
                          border: '1px solid var(--wine-900)',
                          borderRadius: '6px',
                          padding: '6px 10px',
                          fontSize: '0.8rem'
                        }}
                      >
                        <span style={{ color: 'var(--wine-300)', fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
                          Tutor {i + 1}:{' '}
                        </span>
                        <strong style={{ color: 'var(--text-heading)' }}>
                          Prof. {t.nombres} {t.apellidos}
                        </strong>
                      </div>
                    ))
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--wine-950)' }}>
                  <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{curso.aula}</span>
                  <button
                    type="button"
                    className="btn-stealth btn-outline btn-sm"
                    style={{ padding: '4px 10px', fontSize: '0.72rem' }}
                    onClick={() => openAsesoriaModal(curso)}
                  >
                    <Edit3 size={12} /> Designar Tutores
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUBTAB 2 y 3: DIRECTORIO DOCENTE / BAJAS LÓGICAS */}
      {(subTab === 'plantel' || subTab === 'bajas') && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '340px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="stealth-input"
                style={{ paddingLeft: '36px' }}
                placeholder="Buscar docente por nombre, CI o especialidad..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredDocentes.length === 0 ? (
            <div className="card-stealth" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              {subTab === 'bajas'
                ? 'No hay docentes en estado de baja lógica actualmente.'
                : 'No se encontraron docentes con ese criterio.'}
            </div>
          ) : (
            <div className="showcase-grid-3">
              {filteredDocentes.map((d) => {
                const cursosAsesor = cursos.filter(c => (c.asesoresIds || []).includes(d.id));
                const mats = (d.materiasAsignadas || [])
                  .map(mId => materias.find(m => m.id === mId)?.codigo || mId);

                return (
                  <div key={d.id} className="card-stealth card-featured" style={{ padding: '20px', gap: '10px', opacity: d.eliminadoLogico ? 0.78 : 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <span className="stealth-badge badge-wine">CI {d.ci}</span>
                        {d.eliminadoLogico ? (
                          <span className="stealth-badge badge-rose">BAJA LÓGICA</span>
                        ) : (
                          cursosAsesor.length > 0 && (
                            <span className="stealth-badge badge-amber">
                              ASESOR: {cursosAsesor.map(c => c.id).join(', ')}
                            </span>
                          )
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {!d.eliminadoLogico ? (
                          <>
                            <button
                              type="button"
                              className="btn-stealth btn-ghost btn-icon btn-sm"
                              style={{ width: '28px', height: '28px' }}
                              onClick={() => openEditDocente(d)}
                            >
                              <Edit3 size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn-stealth btn-ghost btn-icon btn-sm"
                              style={{ width: '28px', height: '28px', color: 'var(--rose-400)' }}
                              onClick={() => handleSoftDeleteDoc(d)}
                              title="Aplicar Baja Lógica"
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn-stealth btn-teal btn-sm"
                            style={{ padding: '4px 9px', fontSize: '0.7rem' }}
                            onClick={() => handleRestoreDoc(d)}
                          >
                            <RotateCcw size={12} /> Restaurar
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 style={{ fontSize: '1.08rem', color: 'var(--text-heading)' }}>
                        Prof. {d.nombres} {d.apellidos}
                      </h3>
                      <div style={{ fontSize: '0.82rem', color: 'var(--wine-300)', fontWeight: 600 }}>
                        {d.especialidad}
                      </div>
                    </div>

                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Mail size={12} color="var(--wine-400)" /> {d.email}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={12} color="var(--wine-400)" /> Tel: {d.telefono} • RDA: {d.rda || 'S/D'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <BookOpen size={12} color="var(--teal-400)" /> Carga mensual: <strong style={{ color: 'var(--text-heading)' }}>{d.cargaHoraria} hrs</strong>
                      </span>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--wine-900)', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                        Materias: <strong style={{ color: 'var(--teal-300)', fontFamily: 'var(--font-mono)' }}>{mats.join(', ') || 'Ninguna'}</strong>
                      </div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                        Paralelos: <strong style={{ color: 'var(--text-heading)', fontFamily: 'var(--font-mono)' }}>{(d.cursosAsignados || []).join(', ')}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Modal Designar 1 o hasta 2 Asesores */}
      <Modal
        isOpen={Boolean(editingCursoAsesoria)}
        onClose={() => setEditingCursoAsesoria(null)}
        title={`Asesoría de Curso — ${editingCursoAsesoria?.nombre || ''}`}
        subtitle="Regla institucional: mínimo 1 y máximo 2 docentes asesores por paralelo"
        footer={(
          <>
            <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={() => setEditingCursoAsesoria(null)}>
              Cancelar
            </button>
            <button type="submit" form="asesoriaForm" className="btn-stealth btn-primary btn-sm">
              Guardar Asesoría
            </button>
          </>
        )}
      >
        <form id="asesoriaForm" onSubmit={handleSaveAsesoria} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="stealth-form-group">
            <label className="stealth-label">1° Docente Asesor (Titular)</label>
            <select
              className="stealth-select"
              value={asesor1}
              onChange={(e) => setAsesor1(e.target.value)}
              required
            >
              <option value="">-- Seleccionar docente titular --</option>
              {docentesActivos.map((d) => (
                <option key={d.id} value={d.id}>
                  Prof. {d.nombres} {d.apellidos} ({d.especialidad})
                </option>
              ))}
            </select>
          </div>

          <div className="stealth-form-group">
            <label className="stealth-label">2° Docente Co-Asesor (Opcional — Máx. 2)</label>
            <select
              className="stealth-select"
              value={asesor2}
              onChange={(e) => setAsesor2(e.target.value)}
            >
              <option value="">-- Sin segundo co-asesor (solo 1 tutor) --</option>
              {docentesActivos.map((d) => (
                <option key={d.id} value={d.id}>
                  Prof. {d.nombres} {d.apellidos} ({d.especialidad})
                </option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* Modal Crear / Editar Docente con Validaciones */}
      <Modal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
        maxWidth="700px"
        title={editingDoc ? 'Editar Ficha y Carga Horaria Docente' : 'Incorporar Docente de Secundaria'}
        subtitle="Validación de campos activa • Plantel Turno Tarde"
        footer={(
          <>
            <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={() => setIsDocModalOpen(false)}>
              Cancelar
            </button>
            <button type="submit" form="docenteModalForm" className="btn-stealth btn-primary btn-sm">
              Validar y Guardar
            </button>
          </>
        )}
      >
        <form id="docenteModalForm" onSubmit={handleSaveDocente} style={{ display: 'flex', flexDirection: 'column', gap: '13px' }}>
          {docError && (
            <div style={{ background: 'rgba(244,63,94,0.14)', border: '1px solid var(--rose-500)', borderRadius: '6px', padding: '8px 12px', color: 'var(--rose-400)', fontSize: '0.8rem' }}>
              {docError}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Nombres *</label>
              <input
                type="text"
                className="stealth-input"
                required
                value={docForm.nombres}
                onChange={(e) => setDocForm({ ...docForm, nombres: e.target.value })}
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Apellidos *</label>
              <input
                type="text"
                className="stealth-input"
                required
                value={docForm.apellidos}
                onChange={(e) => setDocForm({ ...docForm, apellidos: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">CI *</label>
              <input
                type="text"
                className="stealth-input"
                placeholder="6048123-LP"
                required
                value={docForm.ci}
                onChange={(e) => setDocForm({ ...docForm, ci: e.target.value })}
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Especialidad *</label>
              <input
                type="text"
                className="stealth-input"
                required
                value={docForm.especialidad}
                onChange={(e) => setDocForm({ ...docForm, especialidad: e.target.value })}
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Carga (Hrs)</label>
              <input
                type="number"
                className="stealth-input"
                min="16"
                max="160"
                value={docForm.cargaHoraria}
                onChange={(e) => setDocForm({ ...docForm, cargaHoraria: Number(e.target.value) })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Correo Institucional</label>
              <input
                type="email"
                className="stealth-input"
                value={docForm.email}
                onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Teléfono / Celular</label>
              <input
                type="text"
                className="stealth-input"
                value={docForm.telefono}
                onChange={(e) => setDocForm({ ...docForm, telefono: e.target.value })}
              />
            </div>
          </div>

          <div className="stealth-form-group">
            <label className="stealth-label">Asignaturas Habilitadas</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {materias.map((m) => {
                const active = docForm.materiasAsignadas.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`btn-stealth btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '4px 9px', fontSize: '0.7rem' }}
                    onClick={() =>
                      setDocForm({
                        ...docForm,
                        materiasAsignadas: toggleArrayItem(docForm.materiasAsignadas, m.id)
                      })
                    }
                  >
                    {m.codigo}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="stealth-form-group">
            <label className="stealth-label">Paralelos Asignados (1A–6C)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {cursos.map((c) => {
                const active = docForm.cursosAsignados.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`btn-stealth btn-sm ${active ? 'btn-teal' : 'btn-ghost'}`}
                    style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                    onClick={() =>
                      setDocForm({
                        ...docForm,
                        cursosAsignados: toggleArrayItem(docForm.cursosAsignados, c.id)
                      })
                    }
                  >
                    {c.id}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmDocTarget)}
        onClose={() => setConfirmDocTarget(null)}
        onConfirm={executeConfirmDoc}
        variant={confirmDocTarget?.tipo === 'delete' ? 'danger' : 'primary'}
        title={
          confirmDocTarget?.tipo === 'delete'
            ? 'Confirmar Baja Lógica Docente'
            : 'Confirmar Reactivación Docente'
        }
        message={
          confirmDocTarget?.tipo === 'delete'
            ? `¿Aplicar baja lógica a Prof. ${confirmDocTarget?.docente?.nombres} ${confirmDocTarget?.docente?.apellidos}?`
            : `¿Restaurar al plantel activo a Prof. ${confirmDocTarget?.docente?.nombres} ${confirmDocTarget?.docente?.apellidos}?`
        }
        detail={`CI: ${confirmDocTarget?.docente?.ci || ''} • El historial académico y asignaciones quedan preservados.`}
        confirmLabel={confirmDocTarget?.tipo === 'delete' ? 'Sí, Aplicar Baja Lógica' : 'Sí, Restaurar'}
      />
    </section>
  );
}
