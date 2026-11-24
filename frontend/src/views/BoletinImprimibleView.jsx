import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  GraduationCap, 
  Award, 
  CheckCircle2,
  Calendar,
  Building,
  User
} from 'lucide-react';

export default function BoletinImprimibleView({
  targetEstId,
  colegioInfo,
  onShowToast
}) {
  const [selectedStudentId, setSelectedStudentId] = useState(targetEstId || 'EST-002');

  const studentDatabase = [
    { id: 'EST-001', rude: '807300120261A', ci: '10928374 LP', nombre: 'ALARCÓN QUISPE JHOEL CARLOS', curso: '3° de Secundaria A', nivel: 'SECUNDARIA' },
    { id: 'EST-002', rude: '807300120262B', ci: '11827364 LP', nombre: 'CONDORI MAMANI ERIKA BELÉN', curso: '3° de Secundaria A', nivel: 'SECUNDARIA' },
    { id: 'EST-003', rude: '807300120263C', ci: '12837465 LP', nombre: 'FLORES CHOQUE BRYAN KEVIN', curso: '3° de Secundaria A', nivel: 'SECUNDARIA' },
    { id: 'EST-006', rude: '807300120266F', ci: '13948576 LP', nombre: 'JAMACHI MENDOZA ADRIANA PAZ', curso: '3° de Secundaria A', nivel: 'SECUNDARIA' },
  ];

  const currentEst = studentDatabase.find(e => e.id === selectedStudentId) || studentDatabase[1];

  const notasMaterias = [
    { codigo: 'MAT-301', nombre: 'Matemática y Cálculo', area: 'Exactas', t1: 99, t2: 98, t3: 100 },
    { codigo: 'FIS-302', nombre: 'Física Aplicada', area: 'Exactas', t1: 95, t2: 97, t3: 98 },
    { codigo: 'QUI-303', nombre: 'Química Orgánica', area: 'Exactas', t1: 96, t2: 94, t3: 97 },
    { codigo: 'BIO-304', nombre: 'Biología y Geografía', area: 'Vida y Territorio', t1: 98, t2: 99, t3: 99 },
    { codigo: 'LIT-305', nombre: 'Literatura y Lenguaje', area: 'Humanidades', t1: 100, t2: 98, t3: 99 },
    { codigo: 'SOC-306', nombre: 'Ciencias Sociales e Historia', area: 'Comunidad', t1: 97, t2: 98, t3: 98 },
    { codigo: 'FIL-307', nombre: 'Filosofía y Cosmovisiones', area: 'Cosmovisiones', t1: 95, t2: 96, t3: 97 },
    { codigo: 'ING-308', nombre: 'Lengua Extranjera (Inglés)', area: 'Humanidades', t1: 99, t2: 100, t3: 98 },
    { codigo: 'ROB-309', nombre: 'Robótica y Computación', area: 'Tecnología', t1: 100, t2: 100, t3: 100 },
    { codigo: 'ART-310', nombre: 'Artes Plásticas y Visuales', area: 'Expresión', t1: 98, t2: 97, t3: 98 },
    { codigo: 'MUS-311', nombre: 'Educación Musical', area: 'Expresión', t1: 96, t2: 98, t3: 97 },
    { codigo: 'EDF-312', nombre: 'Educación Física y Deportes', area: 'Salud', t1: 99, t2: 99, t3: 100 },
  ];

  const calcularPromedioAnual = (t1, t2, t3) => Math.round((t1 + t2 + t3) / 3);

  const promediosAnuales = notasMaterias.map(m => calcularPromedioAnual(m.t1, m.t2, m.t3));
  const promedioGeneralAnual = (promediosAnuales.reduce((a, b) => a + b, 0) / promediosAnuales.length).toFixed(1);

  const handlePrint = () => {
    window.print();
  };

  return (
    <section id="boletin" className="showcase-section">
      <div className="showcase-section-header no-print">
        <div>
          <h2><FileText size={26} color="var(--wine-400)" /> Libreta Escolar Oficial (Formato Imprimible)</h2>
          <p>
            Certificación académica trimestral con membrete institucional, firmas oficiales y optimización de impresión (Ctrl + P / Guardar como PDF).
          </p>
        </div>

        <div className="showcase-row">
          <select
            className="stealth-select"
            style={{ width: 'auto', minWidth: '260px' }}
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            {studentDatabase.map(s => (
              <option key={s.id} value={s.id}>{s.nombre} ({s.curso})</option>
            ))}
          </select>

          <button className="btn-stealth btn-primary btn-sm" onClick={handlePrint}>
            <Printer size={15} /> Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Contenedor del Boletín Físico Imprimible */}
      <div
        className="card-stealth boletin-print-wrapper"
        style={{
          background: 'var(--bg-surface)',
          padding: '36px 40px',
          border: '2px solid var(--wine-700)',
          borderRadius: '12px'
        }}
      >
        {/* Membrete Institucional */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid var(--wine-800)',
          paddingBottom: '20px',
          marginBottom: '24px'
        }}>
          <div>
            <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-heading)', textTransform: 'uppercase' }}>
              {colegioInfo?.nombre || 'UNIDAD EDUCATIVA SAN ANDRÉS'}
            </h3>
            <div style={{ fontFamily: 'var(--font-tech)', fontSize: '0.85rem', color: 'var(--wine-400)' }}>
              SISTEMA NACIONAL DE EDUCACIÓN REGULAR • CÓDIGO SIE: 80730012
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Resolución Ministerial N° 458/2026 • Niveles Primaria y Secundaria Comunitaria Productiva
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span className="stealth-badge badge-wine" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
              GESTIÓN ACADÉMICA 2026
            </span>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '6px' }}>
              LIBRETA TRIMESTRAL
            </div>
          </div>
        </div>

        {/* Ficha del Estudiante */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          background: 'var(--bg-nested)',
          padding: '16px 20px',
          borderRadius: '8px',
          border: '1px solid var(--wine-850)',
          marginBottom: '24px'
        }}>
          <div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>ESTUDIANTE</span>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.95rem' }}>{currentEst.nombre}</div>
          </div>
          <div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>CÓDIGO RUDE</span>
            <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--wine-300)' }}>{currentEst.rude}</div>
          </div>
          <div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>CURSO Y PARALELO</span>
            <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{currentEst.curso}</div>
          </div>
          <div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>PROMEDIO ANUAL</span>
            <div style={{ fontWeight: 800, color: 'var(--teal-400)', fontFamily: 'var(--font-mono)', fontSize: '1.1rem' }}>
              {promedioGeneralAnual} pts
            </div>
          </div>
        </div>

        {/* Tabla Centralizadora de Calificaciones */}
        <div className="table-responsive" style={{ marginBottom: '28px' }}>
          <table className="stealth-table" style={{ fontSize: '0.85rem' }}>
            <thead>
              <tr>
                <th style={{ width: '90px' }}>CÓDIGO</th>
                <th>CAMPO Y ÁREA CURRICULAR / MATERIA</th>
                <th style={{ textAlign: 'center', width: '80px' }}>1° TRIM</th>
                <th style={{ textAlign: 'center', width: '80px' }}>2° TRIM</th>
                <th style={{ textAlign: 'center', width: '80px' }}>3° TRIM</th>
                <th style={{ textAlign: 'center', width: '100px' }}>PROM. ANUAL</th>
                <th style={{ textAlign: 'center', width: '110px' }}>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              {notasMaterias.map((mat) => {
                const prom = calcularPromedioAnual(mat.t1, mat.t2, mat.t3);
                const isApproved = prom >= 51;
                return (
                  <tr key={mat.codigo}>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--wine-400)', fontSize: '0.8rem' }}>{mat.codigo}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{mat.nombre}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{mat.area}</div>
                    </td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{mat.t1}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{mat.t2}</td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{mat.t3}</td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`grade-pill ${isApproved ? 'approved' : 'failed'}`} style={{ padding: '2px 8px', fontSize: '0.88rem' }}>
                        {prom}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`stealth-badge ${isApproved ? 'badge-teal' : 'badge-rose'}`} style={{ fontSize: '0.68rem' }}>
                        {isApproved ? 'PROMOVIDO' : 'REPROBADO'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bloque de Firmas y Sello Oficial */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '24px',
          marginTop: '40px',
          paddingTop: '20px',
          borderTop: '1px solid var(--wine-850)',
          textAlign: 'center'
        }}>
          <div>
            <div style={{ height: '50px', borderBottom: '1px dashed var(--wine-700)', marginBottom: '8px' }} />
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-heading)' }}>PROFESOR(A) TUTOR</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Firma y Aclaración</div>
          </div>

          <div>
            <div style={{ height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
              <span className="stealth-badge badge-wine" style={{ borderStyle: 'dashed', padding: '6px 16px' }}>
                SELLO INSTITUCIONAL SIE
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--wine-300)' }}>UNIDAD EDUCATIVA</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Gestión Académica 2026</div>
          </div>

          <div>
            <div style={{ height: '50px', borderBottom: '1px dashed var(--wine-700)', marginBottom: '8px' }} />
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-heading)' }}>DIRECCIÓN GENERAL</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Firma y Sello</div>
          </div>
        </div>
      </div>
    </section>
  );
}
