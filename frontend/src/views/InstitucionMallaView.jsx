import React, { useState, useEffect } from 'react';
import {
  Building2,
  Lock,
  Unlock,
  BookOpen,
  Save,
  ShieldAlert,
  CheckCircle2,
  Edit3,
  Clock,
  MapPin,
  ExternalLink,
  Navigation,
  Plus,
  Trash2,
  RotateCcw,
  Archive
} from 'lucide-react';
import Modal from '../components/common/Modal';
import ConfirmModal from '../components/common/ConfirmModal';
import PaginationControls from '../components/common/PaginationControls';
import { saveMateria, getMaterias, toggleDeleteMateria } from '../services/storageService';

export default function InstitucionMallaView({
  institucion,
  cierresTrimestre,
  materias,
  session,
  onUpdateInstitucion,
  onToggleCierre,
  onRefreshData,
  onShowToast
}) {
  const [formInst, setFormInst] = useState({
    directorActual: institucion.directorActual,
    gestionActiva: institucion.gestionActiva,
    direccion: institucion.direccion,
    resolucionMinisterial: institucion.resolucionMinisterial
  });

  const [matModalOpen, setMatModalOpen] = useState(false);
  const [verMatBajas, setVerMatBajas] = useState(false);
  const [editingMat, setEditingMat] = useState(null);
  const [matPage, setMatPage] = useState(1);
  const [matPageSize, setMatPageSize] = useState(10);
  const [confirmAction, setConfirmAction] = useState(null); // { tipo: 'cierre'|'materia', payload }
  const [matForm, setMatForm] = useState({
    codigo: '',
    nombre: '',
    nombreCorto: '',
    campo: 'Comunidad y Sociedad',
    horasSemanales: 4
  });

  useEffect(() => {
    setFormInst({
      directorActual: institucion.directorActual,
      gestionActiva: institucion.gestionActiva,
      direccion: institucion.direccion,
      resolucionMinisterial: institucion.resolucionMinisterial
    });
  }, [institucion]);

  const isDirector = session?.rol === 'DIRECTOR';

  const handleSaveInst = (e) => {
    e.preventDefault();
    if (!isDirector) return;
    onUpdateInstitucion(formInst);
  };

  const openCreateMateria = () => {
    setEditingMat(null);
    setMatForm({
      codigo: 'TAL-INV',
      nombre: '',
      nombreCorto: '',
      campo: 'Ciencia, Tecnología y Producción',
      horasSemanales: 2
    });
    setMatModalOpen(true);
  };

  const openEditMateria = (mat) => {
    setEditingMat(mat);
    setMatForm({
      codigo: mat.codigo,
      nombre: mat.nombre,
      nombreCorto: mat.nombreCorto || mat.nombre,
      campo: mat.campo,
      horasSemanales: mat.horasSemanales
    });
    setMatModalOpen(true);
  };

  const handleSaveMat = (e) => {
    e.preventDefault();
    saveMateria(editingMat ? { ...editingMat, ...matForm } : matForm, session);
    setEditingMat(null);
    setMatModalOpen(false);
    onRefreshData();
    onShowToast(
      editingMat
        ? 'Asignatura actualizada en la malla curricular.'
        : 'Nueva asignatura agregada y sincronizada en contadores y planillas.'
    );
  };

  const handleToggleDeleteMat = (mat) => {
    setConfirmAction({ tipo: 'materia', payload: mat });
  };

  const executeConfirmedAction = () => {
    if (!confirmAction) return;
    if (confirmAction.tipo === 'materia') {
      const mat = confirmAction.payload;
      const eliminar = !mat.eliminadoLogico;
      toggleDeleteMateria(mat.id, eliminar, session);
      onRefreshData();
      onShowToast(
        eliminar
          ? `Asignatura ${mat.codigo} enviada a baja lógica.`
          : `Asignatura ${mat.codigo} restaurada a la malla activa.`
      );
    } else if (confirmAction.tipo === 'cierre') {
      const { per, cerrar } = confirmAction.payload;
      onToggleCierre(per, cerrar);
    }
    setConfirmAction(null);
  };

  const todasMateriasIncluyendoBajas = getMaterias({ incluirEliminadas: true });
  const materiasBajasCount = todasMateriasIncluyendoBajas.filter(m => m.eliminadoLogico).length;
  const listaMateriasTabla = verMatBajas
    ? todasMateriasIncluyendoBajas.filter(m => m.eliminadoLogico)
    : materias;
  const matTotalPages = Math.max(1, Math.ceil(listaMateriasTabla.length / matPageSize));
  const safeMatPage = Math.min(matPage, matTotalPages);
  const paginatedMaterias = listaMateriasTabla.slice((safeMatPage - 1) * matPageSize, safeMatPage * matPageSize);

  const totalHorasSemanales = materias.reduce((acc, m) => acc + (Number(m.horasSemanales) || 0), 0);

  return (
    <section id="institucion" className="showcase-section animate-fade-in">
      {/* Encabezado */}
      <div className="showcase-section-header">
        <div>
          <h2><Building2 size={26} color="var(--wine-400)" /> Configuración Institucional, Cierres y Malla Curricular</h2>
          <p>
            Administración paramétrica de la <strong>Unidad Educativa &ldquo;La Merced B&rdquo;</strong> (RUE: <code>80730166</code>),
            designación dinámica de Dirección, control de cierre trimestral y las 14 asignaturas humanísticas de la Ley N° 070.
          </p>
        </div>
        <span className="stealth-badge badge-wine">MÓDULO 1 • DIRECCIÓN</span>
      </div>

      {/* Fila Superior: Datos de Dirección Dinámica + Control de Cierres Trimestrales */}
      <div className="showcase-grid-2">
        {/* Tarjeta 1: Autoridad Dinámica y Ficha RUE */}
        <form onSubmit={handleSaveInst} className="card-stealth card-featured" style={{ gap: '16px' }}>
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="metric-header" style={{ marginBottom: 0 }}>
            <span className="metric-label" style={{ color: 'var(--wine-300)' }}>
              FICHA OFICIAL RUE / SIE & AUTORIDAD EN EJERCICIO
            </span>
            <span className="stealth-badge badge-teal">SINGLE-TENANT</span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
            background: 'var(--bg-nested)',
            border: '1px solid var(--wine-900)',
            borderRadius: '8px',
            padding: '12px'
          }}>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>CÓDIGO RUE / SIE</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--wine-300)' }}>
                {institucion.codigoRue}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>TURNO OFICIAL</div>
              <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{institucion.turno}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>DEPENDENCIA</div>
              <div style={{ fontWeight: 700, color: 'var(--teal-400)', fontSize: '0.82rem' }}>Fiscal (Sin Aranceles)</div>
            </div>
          </div>

          <div className="stealth-form-group">
            <label className="stealth-label">
              Director(a) en Ejercicio (Parametrizable por Gestión)
            </label>
            <input
              type="text"
              className="stealth-input"
              disabled={!isDirector}
              value={formInst.directorActual}
              onChange={(e) => setFormInst({ ...formInst, directorActual: e.target.value })}
              required
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Se refleja dinámicamente en actas, centralizadores y pie de firma de la Libreta Escolar Oficial.
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Gestión</label>
              <input
                type="number"
                className="stealth-input"
                disabled={!isDirector}
                min="2024"
                max="2035"
                value={formInst.gestionActiva}
                onChange={(e) => setFormInst({ ...formInst, gestionActiva: Number(e.target.value) })}
              />
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Resolución Ministerial Vigente</label>
              <input
                type="text"
                className="stealth-input"
                disabled={!isDirector}
                value={formInst.resolucionMinisterial}
                onChange={(e) => setFormInst({ ...formInst, resolucionMinisterial: e.target.value })}
              />
            </div>
          </div>

          <div className="stealth-form-group">
            <label className="stealth-label">Ubicación de la Unidad Educativa</label>
            <input
              type="text"
              className="stealth-input"
              disabled={!isDirector}
              value={formInst.direccion}
              onChange={(e) => setFormInst({ ...formInst, direccion: e.target.value })}
            />
          </div>

          {isDirector && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto' }}>
              <button type="submit" className="btn-stealth btn-primary btn-sm">
                <Save size={14} /> Guardar Datos Institucionales
              </button>
            </div>
          )}
        </form>

        {/* Tarjeta 2: Cierre y Publicación de Trimestres */}
        <div className="card-stealth card-featured" style={{ gap: '14px' }}>
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="metric-header" style={{ marginBottom: 0 }}>
            <span className="metric-label" style={{ color: 'var(--amber-400)' }}>
              CONTROL DE CIERRE TRIMESTRAL Y PUBLICACIÓN ESTUDIANTIL
            </span>
            <span className="stealth-badge badge-amber">REGLA DE NEGOCIO</span>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Al cerrar un trimestre se <strong>bloquea la edición de calificaciones para todo el plantel docente</strong> y se habilita automáticamente su visualización en el <strong>Portal Estudiantil (Mi Boletín)</strong>.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['T1', 'T2', 'T3'].map((per) => {
              const info = cierresTrimestre[per];
              const cerrado = info?.cerrado;
              return (
                <div
                  key={per}
                  style={{
                    background: cerrado ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-nested)',
                    border: cerrado ? '1.5px solid var(--teal-600)' : '1.5px solid var(--wine-850)',
                    borderRadius: '8px',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <strong style={{ color: 'var(--text-heading)', fontSize: '0.95rem' }}>
                        {info.nombre} ({per})
                      </strong>
                      {cerrado ? (
                        <span className="stealth-badge badge-teal" style={{ fontSize: '0.65rem' }}>
                          <CheckCircle2 size={11} /> CERRADO Y PUBLICADO
                        </span>
                      ) : (
                        <span className="stealth-badge badge-amber" style={{ fontSize: '0.65rem' }}>
                          <ShieldAlert size={11} /> ABIERTO (CARGA DOCENTE)
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {cerrado
                        ? `Cerrado el ${info.fechaCierre} por ${info.cerradoPor} • Visible para estudiantes`
                        : 'Edición habilitada en Cuaderno Pedagógico • Oculto en Portal Estudiantil'}
                    </div>
                  </div>

                  {isDirector && (
                    <button
                      type="button"
                      className={`btn-stealth btn-sm ${cerrado ? 'btn-outline' : 'btn-primary'}`}
                      onClick={() => setConfirmAction({ tipo: 'cierre', payload: { per, cerrar: !cerrado, nombre: info.nombre } })}
                    >
                      {cerrado ? (
                        <>
                          <Unlock size={13} /> Reabrir {per}
                        </>
                      ) : (
                        <>
                          <Lock size={13} /> Cerrar y Publicar {per}
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bloque Geográfico: Ubicación Exacta de la Unidad Educativa "La Merced B" */}
      <div className="card-stealth card-featured" style={{ gap: '16px' }}>
        <div className="crosshair-tl">+</div>
        <div className="crosshair-tr">+</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1.22rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={20} color="var(--teal-400)" />
              Ubicación Geográfica Exacta — {institucion.nombre}
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Infraestructura Escolar Fiscal (Código SIE Edificio: <code>{institucion.codigoEdificioEscolar || '80730052'}</code>) • Dirección Distrital de Educación <strong>{institucion.distritoEducativo || 'La Paz - 3'}</strong>.
            </p>
          </div>

          <a
            href={institucion.googleMapsUrl || 'https://www.google.com/maps?q=-16.46632,-68.11900'}
            target="_blank"
            rel="noreferrer"
            className="btn-stealth btn-teal btn-sm"
          >
            <Navigation size={14} /> Abrir en Google Maps <ExternalLink size={13} />
          </a>
        </div>

        <div className="showcase-grid-2" style={{ alignItems: 'stretch' }}>
          {/* Ficha detallada de ubicación */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            background: 'var(--bg-nested)',
            border: '1px solid var(--wine-850)',
            borderRadius: '10px',
            padding: '16px 18px'
          }}>
            <div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-tech)' }}>
                DIRECCIÓN OFICIAL Y VÍAS DE REFERENCIA
              </span>
              <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.95rem', marginTop: '2px' }}>
                {institucion.direccion}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {institucion.referenciaUbicacion || 'Zona Villa La Merced / Villa El Carmen, Macrodistrito Periférica — La Paz, Bolivia'}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '8px', borderTop: '1px solid var(--wine-900)' }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>ZONA / MACRODISTRITO</span>
                <div style={{ fontWeight: 700, color: 'var(--wine-200)', fontSize: '0.85rem' }}>
                  {institucion.zona || 'Zona Villa La Merced'} • {institucion.macrodistrito || 'Periférica'}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>DIRECCIÓN DISTRITAL</span>
                <div style={{ fontWeight: 700, color: 'var(--teal-300)', fontSize: '0.85rem' }}>
                  Distrito Educativo {institucion.distritoEducativo || 'La Paz - 3'}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '8px', borderTop: '1px solid var(--wine-900)' }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>COORDENADAS GPS (DECIMALES)</span>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--amber-400)', fontSize: '0.84rem' }}>
                  {institucion.latitud ?? -16.46632}, {institucion.longitud ?? -68.11900}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>COORDENADAS SEXAGESIMALES</span>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.82rem' }}>
                  {institucion.coordenadasDMS || '16° 27\' 59" S, 68° 07\' 08" O'}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--wine-900)', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              <strong>Acceso de transporte cercano:</strong> Parada U.E. La Merced (Calle 4 / Av. Costanera) y conexión con Av. Periférica / Línea Naranja Mi Teleférico.
            </div>
          </div>

          {/* Mapa Interactivo Embebido (OpenStreetMap centrado en -16.46632, -68.11900) */}
          <div style={{
            borderRadius: '10px',
            overflow: 'hidden',
            border: '2px solid var(--wine-700)',
            minHeight: '235px',
            background: 'var(--bg-nested)',
            position: 'relative'
          }}>
            <iframe
              title="Mapa Ubicación Exacta U.E. La Merced B"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-68.1245%2C-16.4702%2C-68.1135%2C-16.4624&layer=mapnik&marker=-16.46632%2C-68.11900"
              style={{ width: '100%', height: '100%', minHeight: '235px', border: 0, display: 'block' }}
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Malla Curricular Humanística (14 Asignaturas Ley 070) */}
      <div className="card-stealth" style={{ gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={20} color="var(--wine-400)" />
              Malla Curricular Humanística Oficial — Secundaria (14 Asignaturas Ley N° 070)
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Aplicada de 1° a 6° de Secundaria en los paralelos A, B y C (Modalidad Humanística Regular, sin BTH).
            </p>
          </div>

          <div className="showcase-row">
            <div className="stealth-tabs">
              <button
                type="button"
                className={`stealth-tab-btn ${!verMatBajas ? 'is-active' : ''}`}
                onClick={() => { setVerMatBajas(false); setMatPage(1); }}
              >
                Activas ({materias.length})
              </button>
              <button
                type="button"
                className={`stealth-tab-btn ${verMatBajas ? 'is-active' : ''}`}
                onClick={() => { setVerMatBajas(true); setMatPage(1); }}
              >
                <Archive size={13} /> Bajas ({materiasBajasCount})
              </button>
            </div>

            <span className="stealth-badge badge-teal">
              <Clock size={12} /> {totalHorasSemanales} HRS / CURSO
            </span>

            {isDirector && !verMatBajas && (
              <button type="button" className="btn-stealth btn-primary btn-sm" onClick={openCreateMateria}>
                <Plus size={14} /> Nueva Materia
              </button>
            )}
          </div>
        </div>

        <div className="table-responsive">
          <table className="stealth-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>N°</th>
                <th style={{ width: '110px' }}>CÓDIGO</th>
                <th>ASIGNATURA HUMANÍSTICA</th>
                <th>CAMPO DE SABERES Y CONOCIMIENTOS</th>
                <th style={{ textAlign: 'center', width: '130px' }}>CARGA SEMANAL</th>
                {isDirector && <th style={{ textAlign: 'center', width: '150px' }}>ACCIONES</th>}
              </tr>
            </thead>
            <tbody>
              {paginatedMaterias.map((m, idx) => (
                <tr key={m.id} className={m.eliminadoLogico ? 'is-failing' : ''}>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    {(safeMatPage - 1) * matPageSize + idx + 1}
                  </td>
                  <td>
                    <span
                      className="stealth-badge badge-wine"
                      style={{ borderLeft: `3px solid ${m.color || 'var(--wine-400)'}` }}
                    >
                      {m.codigo}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{m.nombre}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{m.campo}</td>
                  <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--teal-300)' }}>
                    {m.horasSemanales} hrs/sem
                  </td>
                  {isDirector && (
                    <td style={{ textAlign: 'center' }}>
                      {!m.eliminadoLogico ? (
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn-stealth btn-ghost btn-sm"
                            style={{ padding: '4px 9px' }}
                            onClick={() => openEditMateria(m)}
                          >
                            <Edit3 size={13} /> Editar
                          </button>
                          <button
                            type="button"
                            className="btn-stealth btn-ghost btn-icon btn-sm"
                            style={{ width: '30px', height: '30px', color: 'var(--rose-400)' }}
                            onClick={() => handleToggleDeleteMat(m)}
                            title="Baja lógica de materia"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-stealth btn-teal btn-sm"
                          style={{ padding: '4px 10px' }}
                          onClick={() => handleToggleDeleteMat(m)}
                        >
                          <RotateCcw size={12} /> Restaurar
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <PaginationControls
          totalItems={listaMateriasTabla.length}
          currentPage={safeMatPage}
          pageSize={matPageSize}
          onPageChange={setMatPage}
          onPageSizeChange={setMatPageSize}
          pageSizeOptions={[7, 10, 20]}
          itemLabel="asignaturas"
        />
      </div>

      {/* Modal Crear / Editar Materia */}
      <Modal
        isOpen={matModalOpen}
        onClose={() => { setMatModalOpen(false); setEditingMat(null); }}
        title={editingMat ? 'Ajustar Asignatura de la Malla Humanística' : 'Agregar Nueva Asignatura a la Malla'}
        subtitle="Subsistema de Educación Regular — Nivel Secundario"
        footer={(
          <>
            <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={() => { setMatModalOpen(false); setEditingMat(null); }}>
              Cancelar
            </button>
            <button type="submit" form="editMatForm" className="btn-stealth btn-primary btn-sm">
              <Save size={14} /> Guardar Asignatura
            </button>
          </>
        )}
      >
        <form id="editMatForm" onSubmit={handleSaveMat} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Código</label>
              <input
                type="text"
                className="stealth-input"
                value={matForm.codigo}
                onChange={(e) => setMatForm({ ...matForm, codigo: e.target.value.toUpperCase() })}
                required
              />
            </div>
            <div className="stealth-form-group">
              <label className="stealth-label">Nombre Oficial de la Asignatura</label>
              <input
                type="text"
                className="stealth-input"
                value={matForm.nombre}
                onChange={(e) => setMatForm({ ...matForm, nombre: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: '12px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Campo de Saberes y Conocimientos</label>
              <select
                className="stealth-select"
                value={matForm.campo}
                onChange={(e) => setMatForm({ ...matForm, campo: e.target.value })}
              >
                <option value="Comunidad y Sociedad">Comunidad y Sociedad</option>
                <option value="Ciencia, Tecnología y Producción">Ciencia, Tecnología y Producción</option>
                <option value="Vida, Tierra y Territorio">Vida, Tierra y Territorio</option>
                <option value="Cosmos y Pensamiento">Cosmos y Pensamiento</option>
                <option value="Formación Humanística">Formación Humanística</option>
              </select>
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Horas / Semana</label>
              <input
                type="number"
                min="1"
                max="8"
                className="stealth-input"
                value={matForm.horasSemanales}
                onChange={(e) => setMatForm({ ...matForm, horasSemanales: Number(e.target.value) })}
                required
              />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeConfirmedAction}
        variant={confirmAction?.tipo === 'cierre' ? 'warning' : confirmAction?.payload?.eliminadoLogico ? 'primary' : 'danger'}
        title={
          confirmAction?.tipo === 'cierre'
            ? (confirmAction.payload.cerrar ? `Cerrar y Publicar ${confirmAction.payload.per}` : `Reabrir ${confirmAction?.payload?.per}`)
            : (confirmAction?.payload?.eliminadoLogico ? 'Restaurar Asignatura' : 'Baja Lógica de Asignatura')
        }
        message={
          confirmAction?.tipo === 'cierre'
            ? (confirmAction.payload.cerrar
                ? `¿Cerrar oficialmente ${confirmAction.payload.nombre} (${confirmAction.payload.per})?`
                : `¿Reabrir ${confirmAction?.payload?.nombre} (${confirmAction?.payload?.per}) para edición docente?`)
            : (confirmAction?.payload?.eliminadoLogico
                ? `¿Restaurar la asignatura ${confirmAction?.payload?.nombre} a la malla activa?`
                : `¿Aplicar baja lógica a la asignatura ${confirmAction?.payload?.nombre}?`)
        }
        detail={
          confirmAction?.tipo === 'cierre'
            ? (confirmAction.payload.cerrar
                ? 'Se bloqueará la edición en el Cuaderno Pedagógico y las notas pasarán a estado visible en el Portal Estudiantil.'
                : 'Los docentes podrán volver a modificar las calificaciones de este trimestre.')
            : 'Se conservarán todas las calificaciones históricas vinculadas a esta asignatura.'
        }
        confirmLabel={confirmAction?.tipo === 'cierre' ? 'Sí, Confirmar' : 'Confirmar'}
      />
    </section>
  );
}
