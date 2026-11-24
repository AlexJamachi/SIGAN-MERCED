import React, { useState, useEffect } from 'react';
import { Award, Printer, User, School, Calendar, CheckCircle2, AlertCircle, FileText, ChevronRight } from 'lucide-react';
import { getEstudiantes, getBoletinEstudiante, getColegio } from '../services/storageService';

export default function BoletinView({ initialEstudianteId }) {
  const [estudiantes, setEstudiantes] = useState([]);
  const [selectedEstId, setSelectedEstId] = useState(initialEstudianteId || '');
  const [boletinData, setBoletinData] = useState(null);
  const [colegioInfo, setColegioInfo] = useState(null);

  useEffect(() => {
    const list = getEstudiantes();
    setEstudiantes(list);
    setColegioInfo(getColegio());

    if (list.length > 0) {
      const targetId = initialEstudianteId && list.some(e => e.id === initialEstudianteId)
        ? initialEstudianteId
        : list[0].id;
      setSelectedEstId(targetId);
    }
  }, [initialEstudianteId]);

  useEffect(() => {
    if (selectedEstId) {
      const data = getBoletinEstudiante(selectedEstId);
      setBoletinData(data);
    }
  }, [selectedEstId]);

  const handlePrint = () => {
    window.print();
  };

  if (!boletinData) {
    return (
      <div className="card-cyber" style={{ padding: '32px', textAlign: 'center' }}>
        <p>Cargando información del boletín escolar...</p>
      </div>
    );
  }

  const { estudiante, curso, materiasBoletin, promedioGeneral, puesto, totalEstudiantesCurso, aprobadas, reprobadas } = boletinData;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Controles de Selección e Impresión (Ocultos al Imprimir) */}
      <div className="card-cyber card-wine-featured no-print" style={{ padding: '18px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              SELECCIONAR ESTUDIANTE:
            </span>
            <select
              value={selectedEstId}
              onChange={(e) => setSelectedEstId(e.target.value)}
              className="form-select"
              style={{ minWidth: '260px' }}
            >
              {estudiantes.map(est => (
                <option key={est.id} value={est.id}>
                  {est.apellidos}, {est.nombres} ({est.cursoId})
                </option>
              ))}
            </select>
          </div>

          <button onClick={handlePrint} className="btn btn-primary">
            <Printer size={16} />
            <span>Imprimir Boletín Oficial / PDF</span>
          </button>
        </div>
      </div>

      {/* DOCUMENTO OFICIAL: LIBRETA DE CALIFICACIONES ESCOLAR */}
      <div
        className="card-cyber"
        style={{
          backgroundColor: 'var(--bg-surface)',
          padding: '36px 40px',
          border: '2px solid var(--wine-700)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-hard-lg)'
        }}
      >
        {/* Cabecera Formal Institucional */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid var(--wine-600)', paddingBottom: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                backgroundColor: 'var(--wine-700)',
                border: '2px solid var(--wine-500)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff'
              }}
            >
              <School size={32} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-heading)', textTransform: 'uppercase' }}>
                {colegioInfo?.nombre}
              </h2>
              <div style={{ fontSize: '0.82rem', color: 'var(--wine-300)', fontFamily: 'var(--font-tech)' }}>
                CÓDIGO SIE: {colegioInfo?.codigoSie} • GESTIÓN ACADÉMICA {colegioInfo?.gestion}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {colegioInfo?.direccion}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="badge badge-wine" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
              BOLETÍN TRIMESTRAL OFICIAL
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              Régimen: {colegioInfo?.sistemaEvaluacion}
            </div>
          </div>
        </div>

        {/* Ficha del Estudiante */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
            backgroundColor: 'var(--bg-nested)',
            padding: '16px 20px',
            borderRadius: 'var(--radius-sm)',
            border: '1.5px solid var(--wine-900)',
            marginBottom: '24px'
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-tech)' }}>ESTUDIANTE</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-heading)' }}>
              {estudiante.apellidos}, {estudiante.nombres}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-tech)' }}>CÓDIGO RUDE</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--wine-300)' }}>
              {estudiante.rude}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-tech)' }}>CURSO Y NIVEL</div>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>
              {curso?.nombre} ({estudiante.nivel})
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontFamily: 'var(--font-tech)' }}>PUESTO EN EL CURSO</div>
            <div style={{ fontWeight: 800, color: 'var(--teal-300)', fontFamily: 'var(--font-mono)', fontSize: '1.05rem' }}>
              #{puesto} de {totalEstudiantesCurso} alumnos
            </div>
          </div>
        </div>

        {/* Tabla de Calificaciones Trimestrales */}
        <div className="table-responsive" style={{ marginBottom: '24px', boxShadow: 'none' }}>
          <table className="table-cyber" style={{ fontSize: '0.88rem' }}>
            <thead>
              <tr>
                <th style={{ width: '130px' }}>Área Curricular</th>
                <th>Asignatura</th>
                <th style={{ width: '90px', textAlign: 'center' }}>1er Trim</th>
                <th style={{ width: '90px', textAlign: 'center' }}>2do Trim</th>
                <th style={{ width: '90px', textAlign: 'center' }}>3er Trim</th>
                <th style={{ width: '110px', textAlign: 'center' }}>Promedio Anual</th>
                <th style={{ width: '110px', textAlign: 'center' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {materiasBoletin.map(m => (
                <tr key={m.materiaId}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem', textTransform: 'uppercase', fontFamily: 'var(--font-tech)' }}>
                    {m.area}
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-heading)' }}>
                    {m.nombre}
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {m.t1 !== null ? m.t1 : '-'}
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {m.t2 !== null ? m.t2 : '-'}
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {m.t3 !== null ? m.t3 : '-'}
                  </td>
                  <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: 800 }}>
                    <span style={{ color: m.promedioAnual >= 51 ? 'var(--teal-300)' : 'var(--rose-400)' }}>
                      {m.promedioAnual > 0 ? m.promedioAnual : '-'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge ${m.estado === 'Aprobado' ? 'badge-aprobado' : m.estado === 'Reprobado' ? 'badge-reprobado' : 'badge-outline'}`}>
                      {m.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Resumen Final de Rendimiento Escolar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'center' }}>
          <div
            style={{
              padding: '16px 20px',
              backgroundColor: 'var(--bg-nested)',
              border: '2px solid var(--wine-800)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-tech)', color: 'var(--text-muted)' }}>
                PROMEDIO GENERAL ANUAL
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', fontWeight: 800, color: 'var(--teal-300)' }}>
                {promedioGeneral} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 100</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="badge badge-teal" style={{ marginBottom: '4px' }}>{aprobadas} Aprobadas</div>
              {reprobadas > 0 && <div className="badge badge-rose">{reprobadas} Reprobadas</div>}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <div>• Escala de Calificación: <strong>0 a 100 puntos</strong> (Aprobación mínima: <strong>51 puntos</strong>).</div>
            <div>• Observación Pedagógica: <em>{estudiante.observaciones || 'Estudiante regular sin observaciones.'}</em></div>
            <div>• Certificación válida ante autoridades de educación distrital y departamental.</div>
          </div>
        </div>

        {/* Firmas Oficiales de Impresión */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', marginTop: '48px', paddingTop: '36px', borderTop: '1px dashed var(--wine-800)', textAlign: 'center' }}>
          <div>
            <div style={{ borderBottom: '1.5px solid var(--wine-700)', width: '220px', margin: '0 auto 8px auto', height: '40px' }}></div>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.88rem' }}>Firma y Sello del Tutor de Curso</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Consejo de Profesores</div>
          </div>
          <div>
            <div style={{ borderBottom: '1.5px solid var(--wine-700)', width: '220px', margin: '0 auto 8px auto', height: '40px' }}></div>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.88rem' }}>{colegioInfo?.director}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Dirección General del Establecimiento</div>
          </div>
        </div>

      </div>

    </div>
  );
}
