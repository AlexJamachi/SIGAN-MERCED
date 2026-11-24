import React, { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, Filter, Edit, Trash2, Clock, Layers } from 'lucide-react';
import { getMaterias, saveMateria, deleteMateria, getDocentes } from '../services/storageService';
import Modal from '../components/common/Modal';

export default function MateriasView({ onRefreshMetrics }) {
  const [materias, setMaterias] = useState([]);
  const [docentes, setDocentes] = useState([]);
  const [filterNivel, setFilterNivel] = useState('Todos');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMateria, setEditingMateria] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    codigo: '',
    nombre: '',
    nivel: 'Secundaria',
    area: 'Exactas',
    horasSemanales: 4,
    color: '#A81C57'
  });

  const loadData = () => {
    setMaterias(getMaterias());
    setDocentes(getDocentes());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingMateria(null);
    setFormData({
      codigo: '',
      nombre: '',
      nivel: 'Secundaria',
      area: 'Exactas',
      horasSemanales: 4,
      color: '#A81C57'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (m) => {
    setEditingMateria(m);
    setFormData({
      codigo: m.codigo,
      nombre: m.nombre,
      nivel: m.nivel,
      area: m.area,
      horasSemanales: m.horasSemanales,
      color: m.color || '#A81C57'
    });
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.codigo || !formData.nombre) return;

    saveMateria({
      id: editingMateria ? editingMateria.id : null,
      ...formData
    });

    setIsModalOpen(false);
    loadData();
    if (onRefreshMetrics) onRefreshMetrics();
  };

  const handleDelete = (id) => {
    if (window.confirm('¿Confirmas eliminar esta materia del currículo?')) {
      deleteMateria(id);
      loadData();
      if (onRefreshMetrics) onRefreshMetrics();
    }
  };

  const filtered = materias.filter(m => {
    const matchesNivel = filterNivel === 'Todos' || m.nivel === filterNivel;
    const matchesSearch = m.nombre.toLowerCase().includes(search.toLowerCase()) ||
                          m.codigo.toLowerCase().includes(search.toLowerCase()) ||
                          m.area.toLowerCase().includes(search.toLowerCase());
    return matchesNivel && matchesSearch;
  });

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Cabecera */}
      <div className="card-cyber card-wine-featured" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="badge badge-wine">MALLA CURRICULAR</span>
              <span className="badge badge-outline">GESTIÓN 2026</span>
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              Gestión de Materias y Asignaturas
            </h2>
            <p style={{ color: 'var(--wine-200)', fontSize: '0.88rem' }}>
              Plan de estudios oficial organizado por áreas formativas para Primaria y Secundaria.
            </p>
          </div>

          <button onClick={handleOpenCreate} className="btn btn-primary">
            <Plus size={16} />
            <span>Nueva Materia</span>
          </button>
        </div>
      </div>

      {/* Barra de Filtro y Búsqueda */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['Todos', 'Primaria', 'Secundaria'].map(n => (
            <button
              key={n}
              onClick={() => setFilterNivel(n)}
              className={`btn btn-sm ${filterNivel === n ? 'btn-wine' : 'btn-secondary'}`}
            >
              {n}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
          <input
            type="text"
            placeholder="Buscar por código, materia o área..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '34px', width: '100%' }}
          />
        </div>
      </div>

      {/* Grid de Materias */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {filtered.map(m => (
          <div key={m.id} className="card-cyber" style={{ borderLeft: `5px solid ${m.color || 'var(--wine-600)'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span className="badge badge-wine" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>
                  {m.codigo}
                </span>
                <span className="badge badge-outline" style={{ marginLeft: '6px' }}>
                  {m.nivel}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button onClick={() => handleOpenEdit(m)} className="btn btn-ghost btn-sm btn-icon" title="Editar">
                  <Edit size={14} />
                </button>
                <button onClick={() => handleDelete(m.id)} className="btn btn-ghost btn-sm btn-icon" title="Eliminar" style={{ color: 'var(--rose-400)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <h3 style={{ fontSize: '1.12rem', fontWeight: 700, color: 'var(--text-heading)', marginBottom: '8px' }}>
              {m.nombre}
            </h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: 'var(--text-muted)', paddingTop: '10px', borderTop: '1px solid var(--wine-900)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Layers size={14} style={{ color: 'var(--wine-400)' }} />
                <span>Área: <strong>{m.area}</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Clock size={14} style={{ color: 'var(--wine-400)' }} />
                <span>{m.horasSemanales} hrs/sem</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Crear / Editar Materia */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMateria ? 'Editar Materia Curricular' : 'Registrar Nueva Materia'}
        footer={(
          <>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost">
              Cancelar
            </button>
            <button type="submit" form="materiaForm" className="btn btn-primary">
              Guardar Materia
            </button>
          </>
        )}
      >
        <form id="materiaForm" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Código</label>
              <input
                type="text"
                required
                placeholder="MAT-101"
                value={formData.codigo}
                onChange={(e) => setFormData({ ...formData, codigo: e.target.value.toUpperCase() })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nombre de la Asignatura</label>
              <input
                type="text"
                required
                placeholder="Matemáticas Avanzadas"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Nivel Educativo</label>
              <select
                value={formData.nivel}
                onChange={(e) => setFormData({ ...formData, nivel: e.target.value })}
                className="form-select"
              >
                <option value="Primaria">Primaria</option>
                <option value="Secundaria">Secundaria</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Área Curricular</label>
              <select
                value={formData.area}
                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                className="form-select"
              >
                <option value="Exactas">Exactas (Mat/Fís)</option>
                <option value="Ciencias">Ciencias Naturales</option>
                <option value="Humanidades">Humanidades y Lenguaje</option>
                <option value="Sociales">Ciencias Sociales e Historia</option>
                <option value="Tecnología">Tecnología y Robótica</option>
                <option value="Idiomas">Idiomas y Extranjera</option>
                <option value="Expresión">Artes y Música</option>
                <option value="Deportes">Educación Física</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Carga Horaria Semanal</label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.horasSemanales}
                onChange={(e) => setFormData({ ...formData, horasSemanales: Number(e.target.value) })}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Color Distintivo</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  style={{ width: '40px', height: '40px', border: 'none', background: 'transparent', cursor: 'pointer' }}
                />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{formData.color}</span>
              </div>
            </div>
          </div>
        </form>
      </Modal>

    </div>
  );
}
