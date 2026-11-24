import React, { useState } from 'react';
import { 
  Sliders, 
  BookOpen, 
  Users, 
  GraduationCap, 
  Save, 
  Plus, 
  Minus, 
  CheckCircle2, 
  Layers
} from 'lucide-react';

export default function ConfigCapacidadesView({
  configData,
  onSaveConfig,
  onShowToast
}) {
  const [capacidades, setCapacidades] = useState({
    nombreColegio: configData?.nombreColegio || 'Unidad Educativa San Andrés',
    gestion: configData?.gestion || 2026,
    // Materias
    cantMateriasPrimaria: configData?.cantMateriasPrimaria || 10,
    cantMateriasSecundaria: configData?.cantMateriasSecundaria || 14,
    areasSeleccionadas: configData?.areasSeleccionadas || [
      'Matemáticas', 'Lenguaje y Comunicación', 'Ciencias Naturales (Física/Química/Biología)',
      'Ciencias Sociales e Historia', 'Artes Plásticas y Visuales', 'Educación Musical',
      'Educación Física y Deportes', 'Técnica Tecnológica y Computación', 'Valores y Espiritualidad'
    ],
    // Estudiantes
    cantAlumnosPorAula: configData?.cantAlumnosPorAula || 30,
    paralelosPorCurso: configData?.paralelosPorCurso || 2,
    // Docentes
    cantDocentes: configData?.cantDocentes || 24,
    cargaHorariaPromedio: configData?.cargaHorariaPromedio || 96
  });

  const totalCursos = 12 * capacidades.paralelosPorCurso; // 6 Primaria + 6 Secundaria x paralelos
  const poblacionTotalEstimada = totalCursos * capacidades.cantAlumnosPorAula;

  const handleNumberChange = (field, delta, min = 1, max = 500) => {
    setCapacidades(prev => {
      const current = Number(prev[field]) || 0;
      const updated = Math.min(max, Math.max(min, current + delta));
      return { ...prev, [field]: updated };
    });
  };

  const handleSave = () => {
    onSaveConfig(capacidades);
    onShowToast('¡Capacidades del colegio guardadas exitosamente!');
  };

  return (
    <section id="config" className="showcase-section">
      {/* Encabezado sin BD */}
      <div className="showcase-section-header">
        <div>
          <h2><Sliders size={26} color="var(--wine-400)" /> Configurador Base del Colegio</h2>
          <p>
            Introduce y calibra la cantidad de materias, estudiantes y docentes de tu institución
            para los niveles Primaria y Secundaria. No es necesario ingresar listas individuales de personas en esta fase.
          </p>
        </div>
        <div className="showcase-row">
          <button className="btn-stealth btn-primary btn-sm" onClick={handleSave}>
            <Save size={14} /> Guardar Configuración
          </button>
        </div>
      </div>

      {/* Grid de 3 Bloques: Materias, Estudiantes y Docentes */}
      <div className="showcase-grid-3">

        {/* BLOQUE 1: MATERIAS */}
        <div className="card-stealth card-featured">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="crosshair-bl">+</div>
          <div className="crosshair-br">+</div>

          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--wine-300)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={16} /> 1. PLAN DE MATERIAS
            </span>
            <span className="stealth-badge badge-wine">CURRICULAR</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Asignaturas por nivel formativo:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Materias Primaria (1°-6°)</label>
              <div className="stealth-counter">
                <button className="counter-btn" onClick={() => handleNumberChange('cantMateriasPrimaria', -1, 5, 20)}>
                  <Minus size={16} />
                </button>
                <input
                  type="text"
                  readOnly
                  className="counter-input"
                  value={capacidades.cantMateriasPrimaria}
                />
                <button className="counter-btn" onClick={() => handleNumberChange('cantMateriasPrimaria', 1, 5, 20)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Materias Secundaria (1°-6°)</label>
              <div className="stealth-counter">
                <button className="counter-btn" onClick={() => handleNumberChange('cantMateriasSecundaria', -1, 8, 25)}>
                  <Minus size={16} />
                </button>
                <input
                  type="text"
                  readOnly
                  className="counter-input"
                  value={capacidades.cantMateriasSecundaria}
                />
                <button className="counter-btn" onClick={() => handleNumberChange('cantMateriasSecundaria', 1, 8, 25)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          <label className="stealth-label" style={{ marginBottom: '8px' }}>Áreas Oficiales:</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {capacidades.areasSeleccionadas.slice(0, 6).map((area, idx) => (
              <span key={idx} className="stealth-badge badge-wine" style={{ fontSize: '0.68rem' }}>
                <CheckCircle2 size={11} color="var(--teal-400)" /> {area}
              </span>
            ))}
          </div>
        </div>

        {/* BLOQUE 2: ESTUDIANTES */}
        <div className="card-stealth card-featured">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="crosshair-bl">+</div>
          <div className="crosshair-br">+</div>

          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--teal-300)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={16} /> 2. PADRÓN ESTUDIANTIL
            </span>
            <span className="stealth-badge badge-teal">TOTAL: {poblacionTotalEstimada}</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Capacidad proyectada para los 12 cursos:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Estudiantes por Aula</label>
              <div className="stealth-counter">
                <button className="counter-btn" onClick={() => handleNumberChange('cantAlumnosPorAula', -5, 10, 50)}>
                  <Minus size={16} />
                </button>
                <input
                  type="text"
                  readOnly
                  className="counter-input"
                  value={capacidades.cantAlumnosPorAula}
                />
                <button className="counter-btn" onClick={() => handleNumberChange('cantAlumnosPorAula', 5, 10, 50)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Paralelos por Curso</label>
              <div className="stealth-counter">
                <button className="counter-btn" onClick={() => handleNumberChange('paralelosPorCurso', -1, 1, 4)}>
                  <Minus size={16} />
                </button>
                <input
                  type="text"
                  readOnly
                  className="counter-input"
                  value={capacidades.paralelosPorCurso}
                />
                <button className="counter-btn" onClick={() => handleNumberChange('paralelosPorCurso', 1, 1, 4)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--bg-nested)', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--wine-900)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span>Total Aulas:</span>
              <strong style={{ color: 'var(--text-heading)' }}>{totalCursos} aulas</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              <span>Total Alumnos:</span>
              <strong style={{ color: 'var(--teal-400)', fontFamily: 'var(--font-mono)' }}>{poblacionTotalEstimada} alumnos</strong>
            </div>
          </div>
        </div>

        {/* BLOQUE 3: DOCENTES */}
        <div className="card-stealth card-featured">
          <div className="crosshair-tl">+</div>
          <div className="crosshair-tr">+</div>
          <div className="crosshair-bl">+</div>
          <div className="crosshair-br">+</div>

          <div className="metric-header">
            <span className="metric-label" style={{ color: 'var(--amber-300)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GraduationCap size={16} /> 3. PLANTEL DOCENTE
            </span>
            <span className="stealth-badge badge-amber">{capacidades.cantDocentes} PROFESORES</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Personal docente de planta requerido:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px' }}>
            <div className="stealth-form-group">
              <label className="stealth-label">Cantidad de Profesores</label>
              <div className="stealth-counter">
                <button className="counter-btn" onClick={() => handleNumberChange('cantDocentes', -2, 5, 80)}>
                  <Minus size={16} />
                </button>
                <input
                  type="text"
                  readOnly
                  className="counter-input"
                  value={capacidades.cantDocentes}
                />
                <button className="counter-btn" onClick={() => handleNumberChange('cantDocentes', 2, 5, 80)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className="stealth-form-group">
              <label className="stealth-label">Carga Horaria Mensual</label>
              <div className="stealth-counter">
                <button className="counter-btn" onClick={() => handleNumberChange('cargaHorariaPromedio', -8, 40, 160)}>
                  <Minus size={16} />
                </button>
                <input
                  type="text"
                  readOnly
                  className="counter-input"
                  value={capacidades.cargaHorariaPromedio}
                />
                <button className="counter-btn" onClick={() => handleNumberChange('cargaHorariaPromedio', 8, 40, 160)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--bg-nested)', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--wine-900)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
              <Layers size={13} color="var(--amber-400)" />
              <span>Sugerencia: <strong>{Math.ceil(capacidades.cantDocentes * 0.4)}</strong> en Primaria y <strong>{Math.floor(capacidades.cantDocentes * 0.6)}</strong> en Secundaria.</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
