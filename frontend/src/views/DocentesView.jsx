import React, { useState, useEffect } from 'react';
import { GraduationCap, Plus, Search, Mail, Phone, BookOpen, Edit, Trash2 } from 'lucide-react';
import { getDocentes, saveDocente, deleteDocente, getMaterias } from '../services/storageService';
import Modal from '../components/common/Modal';

export default function DocentesView({ onRefreshMetrics }) {
  const [docentes, setDocentes] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDocente, setEditingDocente] = useState(null);

  const [formData, setFormData] = useState({
    ci: '',
    nombres: '',
    apellidos: '',
    especialidad: '',
    email: '',
    telefono: '',
    cargaHoraria: 30,
    estado: 'Activo'
  });

  const loadData = () => {
    setDocentes(getDocentes());
    setMaterias(getMaterias());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingDocente(null);
    setFormData({
      ci: '',
      nombres: '',
      apellidos: '',
      especialidad: '',
      email: '',
      telefono: '',
      cargaHoraria: 30,
      estado: 'Activo'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (d) => {
    setEditingDocente(d);
    setFormData({
      ci: d.ci,
      nombres: d.nombres,
      apellidos: d.apellidos,
      especialidad: d.especialidad,
      email: d.email,
      telefono: d.telefono,
      cargaHoraria: d.cargaHoraria,
      estado: d.estado
    });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.nombres || !formData.apellidos) return;

    saveDocente({
      id: editingDocente ? editingDocente.id : null,
      ...formData
    });

    setIsModalOpen(false);
    loadData();
    if (onRefreshMetrics) onRefreshMetrics();
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Deseas desvincular a este docente del plantel?')) {
      deleteDocente(id);
      loadData();
      if (onRefreshMetrics) onRefreshMetrics();
    }
  };

  const filtered = docentes.filter(d => {
    const full = `${d.nombres} ${d.apellidos} ${d.especialidad} ${d.ci}`.toLowerCase();
    return full.includes(search.toLowerCase());
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Cabecera */}
      <div className="card-cyber card-wine-featured" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="badge badge-wine">PLANTEL DOCENTE</span>
              <span className="badge badge-teal">PROFESORADO ACTIVO</span>
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              Directorio de Docentes y Profesores
            </h2>
            <p style={{ color: 'var(--wine-200)', fontSize: '0.88rem' }}>
              Gestión del cuerpo docente, especialidades formativas y asignación de carga horaria.
            </p>
          </div>

          <button onClick={handleOpenCreate} className="btn btn-primary">
            <Plus size={16} />
            <span>Registrar Docente</span>
          </button>
        </div>
      </div>

      {/* Buscador */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ position: 'relative', width: '320px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            placeholder="Buscar por nombre, CI o especialidad..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '34px', width: '100%' }}
          />
        </div>
      </div>

      {/* Directorio de Docentes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
        {filtered.map(d => (
          <div key={d.id} className="card-cyber">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <span className="badge badge-wine">{d.estado}</span>
                <span className="badge badge-outline" style={{ marginLeft: '6px', fontFamily: 'var(--font-mono)' }}>
                  CI: {d.ci}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button onClick={() => handleOpenEdit(d)} className="btn btn-ghost btn-sm btn-icon" title="Editar">
                  <Edit size={14} />
                </button>
                <button onClick={() => handleDelete(d.id)} className="btn btn-ghost btn-sm btn-icon" title="Eliminar" style={{ color: 'var(--rose-400)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <h3 style={{ fontSize: '1.18rem', fontWeight: 700, color: 'var(--text-heading)', marginBottom: '4px' }}>
              {d.nombres} {d.apellidos}
            </h3>

            <p style={{ color: 'var(--wine-300)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '14px' }}>
              {d.especialidad}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', borderTop: '1px solid var(--wine-900)', paddingTop: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Mail size={13} style={{ color: 'var(--wine-400)' }} />
                <span>{d.email || 'Sin correo registrado'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={13} style={{ color: 'var(--wine-400)' }} />
                <span>{d.telefono || 'Sin teléfono'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <BookOpen size={13} style={{ color: 'var(--teal-400)' }} />
                <span>Carga: <strong>{d.cargaHoraria} horas pedagógicas</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Crear/Editar Docente */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDocente ? 'Editar Ficha Docente' : 'Alta de Nuevo Docente'}
        footer={(
          <>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">
              Cancelar
            </button>
            <button type="submit" form="docenteForm" className="btn btn-primary">
              Guardar Docente
            </button>
          </>
        )}
      >
        <form id="docenteForm" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Nombres</label>
              <input
                type="text"
                required
                placeholder="Carlos Alberto"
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
                placeholder="Mendoza Quispe"
                value={formData.apellidos}
                onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Cédula de Identidad (CI)</label>
              <input
                type="text"
                required
                placeholder="5129840-LP"
                value={formData.ci}
                onChange={(e) => setFormData({ ...formData, ci: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Especialidad / Título</label>
              <input
                type="text"
                required
                placeholder="Lic. Ciencias Matemáticas"
                value={formData.especialidad}
                onChange={(e) => setFormData({ ...formData, especialidad: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Correo Institucional</label>
              <input
                type="email"
                placeholder="docente@ayacucho.edu.bo"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono / WhatsApp</label>
              <input
                type="text"
                placeholder="72091432"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Carga Horaria Semanal</label>
              <input
                type="number"
                min="4"
                max="60"
                value={formData.cargaHoraria}
                onChange={(e) => setFormData({ ...formData, cargaHoraria: Number(e.target.value) })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                className="form-select"
              >
                <option value="Activo">Activo</option>
                <option value="Licencia">Con Licencia</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

    </div>
  );
}
