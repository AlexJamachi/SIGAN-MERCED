import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, FileText, Edit, Trash2, GraduationCap } from 'lucide-react';
import { getEstudiantes, saveEstudiante, deleteEstudiante, getCursos } from '../services/storageService';
import Modal from '../components/common/Modal';

export default function EstudiantesView({ onNavigateToBoletin, onRefreshMetrics }) {
  const [estudiantes, setEstudiantes] = useState([]);
  const [cursos, setCursos] = useState([]);
  const [selectedCursoId, setSelectedCursoId] = useState('Todos');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEstudiante, setEditingEstudiante] = useState(null);

  const [formData, setFormData] = useState({
    rude: '',
    ci: '',
    nombres: '',
    apellidos: '',
    cursoId: 'SEC-4A',
    nivel: 'Secundaria',
    fechaNacimiento: '2010-01-01',
    genero: 'M',
    tutorNombre: '',
    tutorTelefono: '',
    estado: 'Regular',
    observaciones: ''
  });

  const loadData = () => {
    setEstudiantes(getEstudiantes());
    setCursos(getCursos());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingEstudiante(null);
    const newRude = '80730018' + new Date().getFullYear() + Math.floor(100 + Math.random() * 900);
    setFormData({
      rude: newRude,
      ci: '',
      nombres: '',
      apellidos: '',
      cursoId: cursos[0]?.id || 'SEC-4A',
      nivel: cursos[0]?.nivel || 'Secundaria',
      fechaNacimiento: '2010-01-01',
      genero: 'M',
      tutorNombre: '',
      tutorTelefono: '',
      estado: 'Regular',
      observaciones: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (est) => {
    setEditingEstudiante(est);
    setFormData({
      rude: est.rude,
      ci: est.ci,
      nombres: est.nombres,
      apellidos: est.apellidos,
      cursoId: est.cursoId,
      nivel: est.nivel,
      fechaNacimiento: est.fechaNacimiento,
      genero: est.genero,
      tutorNombre: est.tutorNombre,
      tutorTelefono: est.tutorTelefono,
      estado: est.estado,
      observaciones: est.observaciones || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.nombres || !formData.apellidos || !formData.rude) return;

    // Obtener nivel del curso seleccionado
    const cur = cursos.find(c => c.id === formData.cursoId);
    const nivel = cur ? cur.nivel : 'Secundaria';

    saveEstudiante({
      id: editingEstudiante ? editingEstudiante.id : null,
      ...formData,
      nivel
    });

    setIsModalOpen(false);
    loadData();
    if (onRefreshMetrics) onRefreshMetrics();
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Confirmas dar de baja la matrícula de este estudiante?')) {
      deleteEstudiante(id);
      loadData();
      if (onRefreshMetrics) onRefreshMetrics();
    }
  };

  const filtered = estudiantes.filter(e => {
    const matchesCurso = selectedCursoId === 'Todos' || e.cursoId === selectedCursoId;
    const full = `${e.nombres} ${e.apellidos} ${e.rude} ${e.ci}`.toLowerCase();
    const matchesSearch = full.includes(search.toLowerCase());
    return matchesCurso && matchesSearch;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Cabecera */}
      <div className="card-cyber card-wine-featured" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="badge badge-wine">PADRÓN ESTUDIANTIL</span>
              <span className="badge badge-teal">MATRÍCULA 2026</span>
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              Registro de Estudiantes (Primaria y Secundaria)
            </h2>
            <p style={{ color: 'var(--wine-200)', fontSize: '0.88rem' }}>
              Base de alumnos inscritos con código RUDE, seguimiento académico y generación de boletines.
            </p>
          </div>

          <button onClick={handleOpenCreate} className="btn btn-primary">
            <Plus size={16} />
            <span>Inscribir Estudiante</span>
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>FILTRAR CURSO:</span>
          <select
            value={selectedCursoId}
            onChange={(e) => setSelectedCursoId(e.target.value)}
            className="form-select"
            style={{ minWidth: '180px' }}
          >
            <option value="Todos">Todos los Cursos</option>
            {cursos.map(c => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>

        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            placeholder="Buscar por nombre, RUDE o CI..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '34px', width: '100%' }}
          />
        </div>
      </div>

      {/* Tabla de Estudiantes */}
      <div className="table-responsive">
        <table className="table-cyber">
          <thead>
            <tr>
              <th style={{ width: '50px', textAlign: 'center' }}>#</th>
              <th>Código RUDE</th>
              <th>Apellidos y Nombres</th>
              <th>Curso / Grado</th>
              <th>Nivel</th>
              <th>Apoderado / Contacto</th>
              <th>Estado</th>
              <th style={{ textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                  No se encontraron estudiantes para los filtros seleccionados.
                </td>
              </tr>
            ) : (
              filtered.map((est, idx) => (
                <tr key={est.id}>
                  <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                    {idx + 1}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--wine-300)', fontWeight: 700 }}>
                    {est.rude}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
                      {est.apellidos}, {est.nombres}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      CI: {est.ci || 'Sin CI'} • Género: {est.genero}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-wine">{est.cursoId}</span>
                  </td>
                  <td>
                    <span className="badge badge-outline">{est.nivel}</span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-heading)' }}>{est.tutorNombre || 'No registrado'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tel: {est.tutorTelefono || '-'}</div>
                  </td>
                  <td>
                    <span className="badge badge-teal">{est.estado}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                      <button
                        onClick={() => onNavigateToBoletin(est.id)}
                        className="btn btn-sm btn-secondary"
                        title="Ver Boletín Oficial de Notas"
                      >
                        <FileText size={13} />
                        <span>Boletín</span>
                      </button>
                      <button onClick={() => handleOpenEdit(est)} className="btn btn-ghost btn-sm btn-icon" title="Editar">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(est.id)} className="btn btn-ghost btn-sm btn-icon" title="Eliminar" style={{ color: 'var(--rose-400)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Registrar/Editar Estudiante */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingEstudiante ? 'Editar Ficha del Estudiante' : 'Inscripción de Estudiante'}
        footer={(
          <>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">
              Cancelar
            </button>
            <button type="submit" form="estudianteForm" className="btn btn-primary">
              Guardar Matrícula
            </button>
          </>
        )}
      >
        <form id="estudianteForm" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Código RUDE Oficial</label>
              <input
                type="text"
                required
                value={formData.rude}
                onChange={(e) => setFormData({ ...formData, rude: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Cédula de Identidad (CI)</label>
              <input
                type="text"
                placeholder="10928341-LP"
                value={formData.ci}
                onChange={(e) => setFormData({ ...formData, ci: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Nombres</label>
              <input
                type="text"
                required
                placeholder="Mateo Sebastián"
                value={formData.nombres}
                onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Apellidos</label>
              <input
                type="text"
                required
                placeholder="Aruquipa Condori"
                value={formData.apellidos}
                onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Asignar a Curso</label>
              <select
                value={formData.cursoId}
                onChange={(e) => setFormData({ ...formData, cursoId: e.target.value })}
                className="form-select"
              >
                {cursos.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Género</label>
              <select
                value={formData.genero}
                onChange={(e) => setFormData({ ...formData, genero: e.target.value })}
                className="form-select"
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Nombre del Apoderado/Tutor</label>
              <input
                type="text"
                placeholder="Gonzalo Aruquipa"
                value={formData.tutorNombre}
                onChange={(e) => setFormData({ ...formData, tutorNombre: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono del Apoderado</label>
              <input
                type="text"
                placeholder="71234567"
                value={formData.tutorTelefono}
                onChange={(e) => setFormData({ ...formData, tutorTelefono: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Observaciones Pedagógicas</label>
            <input
              type="text"
              placeholder="Habilidades destacadas, requerimientos de apoyo..."
              value={formData.observaciones}
              onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
              className="form-input"
            />
          </div>
        </form>
      </Modal>

    </div>
  );
}
