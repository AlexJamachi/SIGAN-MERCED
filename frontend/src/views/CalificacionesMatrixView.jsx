import React, { useState } from 'react';
import { 
  Table2, 
  Search, 
  Download, 
  Save, 
  FileSpreadsheet, 
  GraduationCap, 
  FileText,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  UserCheck
} from 'lucide-react';

export default function CalificacionesMatrixView({
  activeTrimestre,
  setActiveTrimestre,
  onNavigateToBoletin,
  onShowToast
}) {
  const [selectedNivel, setSelectedNivel] = useState('secundaria'); // 'primaria' | 'secundaria'
  const [selectedCurso, setSelectedCurso] = useState('3-sec');
  const [selectedMateria, setSelectedMateria] = useState('mat');
  const [searchTerm, setSearchTerm] = useState('');

  // Cursos disponibles según nivel
  const cursosPrimaria = [
    { id: '1-prim', label: '1° de Primaria A' },
    { id: '2-prim', label: '2° de Primaria A' },
    { id: '3-prim', label: '3° de Primaria A' },
    { id: '4-prim', label: '4° de Primaria A' },
    { id: '5-prim', label: '5° de Primaria A' },
    { id: '6-prim', label: '6° de Primaria A' },
  ];

  const cursosSecundaria = [
    { id: '1-sec', label: '1° de Secundaria A' },
    { id: '2-sec', label: '2° de Secundaria A' },
    { id: '3-sec', label: '3° de Secundaria A' },
    { id: '4-sec', label: '4° de Secundaria A' },
    { id: '5-sec', label: '5° de Secundaria A' },
    { id: '6-sec', label: '6° de Secundaria A' },
  ];

  const materiasPrimaria = [
    { id: 'mat-p', label: 'Matemática Primaria', area: 'Exactas' },
    { id: 'len-p', label: 'Comunicación y Lenguajes', area: 'Humanidades' },
    { id: 'cna-p', label: 'Ciencias Naturales', area: 'Vida y Territorio' },
    { id: 'cso-p', label: 'Ciencias Sociales', area: 'Comunidad y Sociedad' },
    { id: 'art-p', label: 'Artes Plásticas', area: 'Expresión' },
    { id: 'mus-p', label: 'Educación Musical', area: 'Expresión' },
    { id: 'edf-p', label: 'Educación Física y Deportes', area: 'Salud' },
    { id: 'tec-p', label: 'Técnica Tecnológica', area: 'Tecnología' },
  ];

  const materiasSecundaria = [
    { id: 'mat', label: 'Matemática y Cálculo', area: 'Exactas' },
    { id: 'fis', label: 'Física Aplicada', area: 'Exactas' },
    { id: 'qui', label: 'Química Orgánica', area: 'Exactas' },
    { id: 'bio', label: 'Biología y Geografía', area: 'Vida y Territorio' },
    { id: 'lit', label: 'Literatura y Lenguaje', area: 'Humanidades' },
    { id: 'his', label: 'Ciencias Sociales e Historia', area: 'Comunidad' },
    { id: 'fil', label: 'Filosofía y Psicología', area: 'Cosmovisiones' },
    { id: 'ing', label: 'Lengua Extranjera (Inglés)', area: 'Humanidades' },
    { id: 'rob', label: 'Robótica y Computación', area: 'Tecnología' },
    { id: 'art', label: 'Artes Plásticas y Dibujo Técnico', area: 'Expresión' },
    { id: 'mus', label: 'Educación Musical', area: 'Expresión' },
    { id: 'edf', label: 'Educación Física', area: 'Salud' },
  ];

  const cursosActuales = selectedNivel === 'primaria' ? cursosPrimaria : cursosSecundaria;
  const materiasActuales = selectedNivel === 'primaria' ? materiasPrimaria : materiasSecundaria;

  // Dataset simulado reactivo para la planilla trimestral
  const [estudiantes, setEstudiantes] = useState([
    { id: 'EST-001', rude: '807300120261A', nombre: 'Alarcón Quispe Jhoel Carlos', saber: 32, hacer: 33, serDecidir: 19, auto: 9 },
    { id: 'EST-002', rude: '807300120262B', nombre: 'Condori Mamani Erika Belén', saber: 35, hacer: 34, serDecidir: 20, auto: 10 },
    { id: 'EST-003', rude: '807300120263C', nombre: 'Flores Choque Bryan Kevin', saber: 24, hacer: 26, serDecidir: 15, auto: 7 },
    { id: 'EST-004', rude: '807300120264D', nombre: 'Gutierrez Tarqui Melany Ross', saber: 30, hacer: 31, serDecidir: 18, auto: 9 },
    { id: 'EST-005', rude: '807300120265E', nombre: 'Huanca Apaza Rodrigo Gabriel', saber: 15, hacer: 18, serDecidir: 10, auto: 5 },
    { id: 'EST-006', rude: '807300120266F', nombre: 'Jamachi Mendoza Adriana Paz', saber: 34, hacer: 35, serDecidir: 19, auto: 10 },
    { id: 'EST-007', rude: '807300120267G', nombre: 'López Bautista Diego Andrés', saber: 28, hacer: 29, serDecidir: 17, auto: 8 },
    { id: 'EST-008', rude: '807300120268H', nombre: 'Mamani Ticona Nayra Lucia', saber: 33, hacer: 32, serDecidir: 19, auto: 9 },
    { id: 'EST-009', rude: '807300120269I', nombre: 'Quispe Ramos Cristian David', saber: 18, hacer: 20, serDecidir: 12, auto: 6 },
    { id: 'EST-010', rude: '807300120260J', nombre: 'Villca Chura Camila Valeria', saber: 31, hacer: 33, serDecidir: 18, auto: 9 },
  ]);

  const handleGradeChange = (estId, dimension, value, maxVal) => {
    const num = Math.max(0, Math.min(maxVal, Number(value) || 0));
    setEstudiantes(prev => prev.map(est => {
      if (est.id === estId) {
        return { ...est, [dimension]: num };
      }
      return est;
    }));
  };

  const filteredEstudiantes = estudiantes.filter(est => 
    est.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    est.rude.includes(searchTerm)
  );

  // Estadísticas de la planilla en vivo
  const notasFinales = filteredEstudiantes.map(e => e.saber + e.hacer + e.serDecidir + e.auto);
  const promedioPlanilla = notasFinales.length > 0 ? (notasFinales.reduce((a, b) => a + b, 0) / notasFinales.length).toFixed(1) : 0;
  const aprobadosCount = notasFinales.filter(n => n >= 51).length;
  const reprobadosCount = notasFinales.filter(n => n < 51).length;

  const handleExportCSV = () => {
    let csv = 'No,RUDE,Apellidos y Nombres,Saber (35),Hacer (35),Ser-Decidir (20),Auto (10),Nota Final,Estado\n';
    filteredEstudiantes.forEach((est, idx) => {
      const total = est.saber + est.hacer + est.serDecidir + est.auto;
      const estado = total >= 51 ? 'APROBADO' : 'REPROBADO';
      csv += `${idx + 1},${est.rude},"${est.nombre}",${est.saber},${est.hacer},${est.serDecidir},${est.auto},${total},${estado}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Planilla_${selectedNivel}_${selectedCurso}_${selectedMateria}_${activeTrimestre}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    onShowToast('Planilla trimestral descargada en CSV exitosamente.');
  };

  return (
    <section id="matriz" className="showcase-section">
      {/* Encabezado */}
      <div className="showcase-section-header">
        <div>
          <h2><Table2 size={26} color="var(--wine-400)" /> Matriz de Calificaciones Trimestrales</h2>
          <p>
            Planilla centralizadora con cálculo reactivo inmediato sobre 100 puntos (Saber 35, Hacer 35, Ser-Decidir 20, Auto 10).
            Puedes editar las notas en tiempo real y ver cómo se actualizan los promedios.
          </p>
        </div>

        <div className="showcase-row">
          <button className="btn-stealth btn-outline btn-sm" onClick={handleExportCSV}>
            <Download size={14} /> Exportar CSV
          </button>
          <button className="btn-stealth btn-primary btn-sm" onClick={() => onShowToast('Cambios guardados en memoria local.')}>
            <Save size={14} /> Guardar Calificaciones
          </button>
        </div>
      </div>

      {/* Barra de Filtros en Cascada (Cyber-Neobrutal) */}
      <div className="card-stealth" style={{ padding: '16px 20px', gap: '16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          
          {/* Selector Nivel: Primaria vs Secundaria */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>NIVEL:</span>
            <div style={{ display: 'flex', background: 'var(--bg-nested)', border: '1.5px solid var(--wine-800)', borderRadius: '6px', padding: '2px' }}>
              <button
                className={`btn-stealth btn-sm ${selectedNivel === 'primaria' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '4px 12px' }}
                onClick={() => {
                  setSelectedNivel('primaria');
                  setSelectedCurso('1-prim');
                  setSelectedMateria('mat-p');
                }}
              >
                PRIMARIA (1°-6°)
              </button>
              <button
                className={`btn-stealth btn-sm ${selectedNivel === 'secundaria' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '4px 12px' }}
                onClick={() => {
                  setSelectedNivel('secundaria');
                  setSelectedCurso('3-sec');
                  setSelectedMateria('mat');
                }}
              >
                SECUNDARIA (1°-6°)
              </button>
            </div>
          </div>

          {/* Selector Curso */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>CURSO:</span>
            <select
              className="stealth-select"
              style={{ width: 'auto', minWidth: '190px' }}
              value={selectedCurso}
              onChange={(e) => setSelectedCurso(e.target.value)}
            >
              {cursosActuales.map(c => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Selector Materia */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>MATERIA:</span>
            <select
              className="stealth-select"
              style={{ width: 'auto', minWidth: '220px' }}
              value={selectedMateria}
              onChange={(e) => setSelectedMateria(e.target.value)}
            >
              {materiasActuales.map(m => (
                <option key={m.id} value={m.id}>{m.label} ({m.area})</option>
              ))}
            </select>
          </div>

          {/* Trimestre Activo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.8rem', color: 'var(--wine-300)' }}>PERIODO:</span>
            <div className="nav-trimester-toggle">
              {['T1', 'T2', 'T3'].map(t => (
                <button
                  key={t}
                  className={`nav-trimester-btn ${activeTrimestre === t ? 'is-active' : ''}`}
                  onClick={() => setActiveTrimestre(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Buscador de Estudiante */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingTop: '10px', borderTop: '1px solid var(--wine-900)' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '420px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="stealth-input"
              style={{ paddingLeft: '38px' }}
              placeholder="Filtrar por apellidos, nombres o RUDE..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Resumen KPI de la Planilla */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '14px', alignItems: 'center' }}>
            <span className="stealth-badge badge-teal">
              <UserCheck size={12} /> {aprobadosCount} Aprobados
            </span>
            {reprobadosCount > 0 && (
              <span className="stealth-badge badge-rose">
                <AlertTriangle size={12} /> {reprobadosCount} en Riesgo
              </span>
            )}
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Promedio Aula: <strong style={{ color: 'var(--wine-200)', fontFamily: 'var(--font-mono)' }}>{promedioPlanilla} pts</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Tabla Matricial de Calificaciones */}
      <div className="table-responsive">
        <table className="stealth-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>N°</th>
              <th>CÓDIGO RUDE</th>
              <th>APELLIDOS Y NOMBRES</th>
              <th style={{ textAlign: 'center', width: '90px' }}>
                SABER<br />
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>MÁX 35</span>
              </th>
              <th style={{ textAlign: 'center', width: '90px' }}>
                HACER<br />
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>MÁX 35</span>
              </th>
              <th style={{ textAlign: 'center', width: '100px' }}>
                SER-DECIDIR<br />
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>MÁX 20</span>
              </th>
              <th style={{ textAlign: 'center', width: '90px' }}>
                AUTO-EVAL<br />
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>MÁX 10</span>
              </th>
              <th style={{ textAlign: 'center', width: '100px' }}>
                NOTA {activeTrimestre}<br />
                <span style={{ fontSize: '0.68rem', color: 'var(--wine-400)' }}>100 PTS</span>
              </th>
              <th style={{ textAlign: 'center', width: '120px' }}>ESTADO</th>
              <th style={{ textAlign: 'center', width: '110px' }}>ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {filteredEstudiantes.map((est, idx) => {
              const notaFinal = est.saber + est.hacer + est.serDecidir + est.auto;
              const isApproved = notaFinal >= 51;
              const isRisk = notaFinal >= 40 && notaFinal < 51;

              return (
                <tr key={est.id} className={!isApproved ? 'is-failing' : ''}>
                  <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>{idx + 1}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--wine-300)' }}>{est.rude}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{est.nombre}</td>
                  
                  {/* Inputs Editables */}
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      min="0"
                      max="35"
                      value={est.saber}
                      onChange={(e) => handleGradeChange(est.id, 'saber', e.target.value, 35)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      min="0"
                      max="35"
                      value={est.hacer}
                      onChange={(e) => handleGradeChange(est.id, 'hacer', e.target.value, 35)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      min="0"
                      max="20"
                      value={est.serDecidir}
                      onChange={(e) => handleGradeChange(est.id, 'serDecidir', e.target.value, 20)}
                    />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input
                      type="number"
                      className="grade-input"
                      min="0"
                      max="10"
                      value={est.auto}
                      onChange={(e) => handleGradeChange(est.id, 'auto', e.target.value, 10)}
                    />
                  </td>

                  {/* Nota Final Calculada */}
                  <td style={{ textAlign: 'center' }}>
                    <span className={`grade-pill ${isApproved ? 'approved' : isRisk ? 'risk' : 'failed'}`}>
                      {notaFinal}
                    </span>
                  </td>

                  {/* Estado */}
                  <td style={{ textAlign: 'center' }}>
                    {isApproved ? (
                      <span className="stealth-badge badge-teal" style={{ fontSize: '0.68rem' }}>
                        <CheckCircle size={11} /> APROBADO
                      </span>
                    ) : (
                      <span className="stealth-badge badge-rose" style={{ fontSize: '0.68rem' }}>
                        <AlertTriangle size={11} /> REPROBADO
                      </span>
                    )}
                  </td>

                  {/* Acciones */}
                  <td style={{ textAlign: 'center' }}>
                    <button
                      className="btn-stealth btn-ghost btn-sm"
                      style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                      onClick={() => {
                        onNavigateToBoletin(est.id);
                        onShowToast(`Generando libreta oficial para: ${est.nombre}`);
                      }}
                      title="Ver Boletín Oficial de Notas del Alumno"
                    >
                      <FileText size={13} /> Boletín
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
