/* ============================================
   SIGEN-EDU — STORAGE SERVICE & BACKEND BRIDGE
   Simulación de Base de Datos Local y Exportación a SQL / MongoDB
   ============================================ */

import {
  INITIAL_COLEGIO,
  INITIAL_CURSOS,
  INITIAL_MATERIAS,
  INITIAL_DOCENTES,
  INITIAL_ESTUDIANTES,
  INITIAL_CALIFICACIONES
} from '../data/seedData';

const STORAGE_KEYS = {
  COLEGIO: 'sigen_edu_colegio',
  CURSOS: 'sigen_edu_cursos',
  MATERIAS: 'sigen_edu_materias',
  DOCENTES: 'sigen_edu_docentes',
  ESTUDIANTES: 'sigen_edu_estudiantes',
  CALIFICACIONES: 'sigen_edu_calificaciones'
};

// Inicialización de LocalStorage con SeedData si está vacío
export function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.COLEGIO)) {
    localStorage.setItem(STORAGE_KEYS.COLEGIO, JSON.stringify(INITIAL_COLEGIO));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CURSOS)) {
    localStorage.setItem(STORAGE_KEYS.CURSOS, JSON.stringify(INITIAL_CURSOS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MATERIAS)) {
    localStorage.setItem(STORAGE_KEYS.MATERIAS, JSON.stringify(INITIAL_MATERIAS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.DOCENTES)) {
    localStorage.setItem(STORAGE_KEYS.DOCENTES, JSON.stringify(INITIAL_DOCENTES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ESTUDIANTES)) {
    localStorage.setItem(STORAGE_KEYS.ESTUDIANTES, JSON.stringify(INITIAL_ESTUDIANTES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CALIFICACIONES)) {
    localStorage.setItem(STORAGE_KEYS.CALIFICACIONES, JSON.stringify(INITIAL_CALIFICACIONES));
  }
}

// Helpers de lectura y escritura
function get(key, fallback) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error('Error reading storage key:', key, e);
    return fallback;
  }
}

function set(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Error writing storage key:', key, e);
  }
}

// 1. Métodos de Colegio
export function getColegio() {
  return get(STORAGE_KEYS.COLEGIO, INITIAL_COLEGIO);
}

export function saveColegio(data) {
  set(STORAGE_KEYS.COLEGIO, data);
  return data;
}

// 2. Métodos de Cursos
export function getCursos(nivel = null) {
  const cursos = get(STORAGE_KEYS.CURSOS, INITIAL_CURSOS);
  if (nivel && nivel !== 'Todos') {
    return cursos.filter(c => c.nivel === nivel);
  }
  return cursos;
}

// 3. Métodos de Materias
export function getMaterias(nivel = null) {
  const materias = get(STORAGE_KEYS.MATERIAS, INITIAL_MATERIAS);
  if (nivel && nivel !== 'Todos') {
    return materias.filter(m => m.nivel === nivel);
  }
  return materias;
}

export function saveMateria(materia) {
  const materias = getMaterias();
  if (materia.id) {
    const index = materias.findIndex(m => m.id === materia.id);
    if (index !== -1) {
      materias[index] = { ...materias[index], ...materia };
    } else {
      materias.push(materia);
    }
  } else {
    materia.id = 'MAT-' + Date.now();
    materias.push(materia);
  }
  set(STORAGE_KEYS.MATERIAS, materias);
  return materia;
}

export function deleteMateria(id) {
  const materias = getMaterias().filter(m => m.id !== id);
  set(STORAGE_KEYS.MATERIAS, materias);
  return true;
}

// 4. Métodos de Docentes
export function getDocentes() {
  return get(STORAGE_KEYS.DOCENTES, INITIAL_DOCENTES);
}

export function saveDocente(docente) {
  const docentes = getDocentes();
  if (docente.id) {
    const idx = docentes.findIndex(d => d.id === docente.id);
    if (idx !== -1) {
      docentes[idx] = { ...docentes[idx], ...docente };
    } else {
      docentes.push(docente);
    }
  } else {
    docente.id = 'DOC-' + Date.now();
    docentes.push(docente);
  }
  set(STORAGE_KEYS.DOCENTES, docentes);
  return docente;
}

export function deleteDocente(id) {
  const docentes = getDocentes().filter(d => d.id !== id);
  set(STORAGE_KEYS.DOCENTES, docentes);
  return true;
}

// 5. Métodos de Estudiantes
export function getEstudiantes(cursoId = null, nivel = null) {
  let estudiantes = get(STORAGE_KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES);
  if (cursoId && cursoId !== 'Todos') {
    estudiantes = estudiantes.filter(e => e.cursoId === cursoId);
  }
  if (nivel && nivel !== 'Todos') {
    estudiantes = estudiantes.filter(e => e.nivel === nivel);
  }
  return estudiantes;
}

export function saveEstudiante(estudiante) {
  const estudiantes = get(STORAGE_KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES);
  if (estudiante.id) {
    const idx = estudiantes.findIndex(e => e.id === estudiante.id);
    if (idx !== -1) {
      estudiantes[idx] = { ...estudiantes[idx], ...estudiante };
    } else {
      estudiantes.push(estudiante);
    }
  } else {
    estudiante.id = 'EST-' + Date.now();
    estudiantes.push(estudiante);
  }
  set(STORAGE_KEYS.ESTUDIANTES, estudiantes);
  return estudiante;
}

export function deleteEstudiante(id) {
  const estudiantes = get(STORAGE_KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES).filter(e => e.id !== id);
  set(STORAGE_KEYS.ESTUDIANTES, estudiantes);
  return true;
}

// 6. Métodos de Calificaciones (Matriz de Notas)
export function getCalificaciones(cursoId = null, materiaId = null, periodo = null) {
  let califs = get(STORAGE_KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES);
  if (cursoId) califs = califs.filter(c => c.cursoId === cursoId);
  if (materiaId) califs = califs.filter(c => c.materiaId === materiaId);
  if (periodo) califs = califs.filter(c => c.periodo === periodo);
  return califs;
}

export function saveCalificacionesBatch(calificacionesList) {
  const allCalifs = get(STORAGE_KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES);
  
  calificacionesList.forEach(item => {
    const saber = Math.min(35, Math.max(0, Number(item.saber) || 0));
    const hacer = Math.min(35, Math.max(0, Number(item.hacer) || 0));
    const serDecidir = Math.min(20, Math.max(0, Number(item.serDecidir) || 0));
    const auto = Math.min(10, Math.max(0, Number(item.auto) || 0));
    const notaFinal = Math.round(saber + hacer + serDecidir + auto);
    const estado = notaFinal >= 51 ? 'Aprobado' : 'Reprobado';

    const cleanItem = {
      ...item,
      saber,
      hacer,
      serDecidir,
      auto,
      notaFinal,
      estado
    };

    const idx = allCalifs.findIndex(c => 
      c.estudianteId === cleanItem.estudianteId &&
      c.materiaId === cleanItem.materiaId &&
      c.periodo === cleanItem.periodo
    );

    if (idx !== -1) {
      allCalifs[idx] = { ...allCalifs[idx], ...cleanItem };
    } else {
      if (!cleanItem.id) cleanItem.id = 'CAL-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
      allCalifs.push(cleanItem);
    }
  });

  set(STORAGE_KEYS.CALIFICACIONES, allCalifs);
  return true;
}

// 7. Generador de Boletín de Notas Escolar
export function getBoletinEstudiante(estudianteId) {
  const estudiantes = get(STORAGE_KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES);
  const estudiante = estudiantes.find(e => e.id === estudianteId);
  if (!estudiante) return null;

  const cursos = getCursos();
  const curso = cursos.find(c => c.id === estudiante.cursoId);
  const materias = getMaterias(estudiante.nivel);
  const allCalifs = get(STORAGE_KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES);

  const materiasBoletin = materias.map(mat => {
    const califT1 = allCalifs.find(c => c.estudianteId === estudianteId && c.materiaId === mat.id && c.periodo === 'T1');
    const califT2 = allCalifs.find(c => c.estudianteId === estudianteId && c.materiaId === mat.id && c.periodo === 'T2');
    const califT3 = allCalifs.find(c => c.estudianteId === estudianteId && c.materiaId === mat.id && c.periodo === 'T3');

    const n1 = califT1 ? califT1.notaFinal : null;
    const n2 = califT2 ? califT2.notaFinal : null;
    const n3 = califT3 ? califT3.notaFinal : null;

    // Cálculo del promedio anual (de los trimestres que tengan nota)
    const validNotes = [n1, n2, n3].filter(n => n !== null);
    const promedioAnual = validNotes.length > 0 
      ? Math.round(validNotes.reduce((acc, curr) => acc + curr, 0) / validNotes.length) 
      : 0;

    return {
      materiaId: mat.id,
      codigo: mat.codigo,
      nombre: mat.nombre,
      area: mat.area,
      t1: n1,
      t2: n2,
      t3: n3,
      promedioAnual,
      estado: promedioAnual >= 51 ? 'Aprobado' : (validNotes.length === 0 ? 'Sin Nota' : 'Reprobado')
    };
  });

  // Promedio General del Estudiante
  const notasConPromedio = materiasBoletin.filter(m => m.promedioAnual > 0);
  const promedioGeneral = notasConPromedio.length > 0
    ? Math.round(notasConPromedio.reduce((acc, curr) => acc + curr.promedioAnual, 0) / notasConPromedio.length)
    : 0;

  // Determinar puesto del curso
  const compañeros = estudiantes.filter(e => e.cursoId === estudiante.cursoId);
  const rankingCompañeros = compañeros.map(c => {
    const cNotas = allCalifs.filter(cal => cal.estudianteId === c.id);
    const cProm = cNotas.length > 0 ? cNotas.reduce((a, b) => a + b.notaFinal, 0) / cNotas.length : 0;
    return { id: c.id, promedio: cProm };
  }).sort((a, b) => b.promedio - a.promedio);

  const puesto = rankingCompañeros.findIndex(r => r.id === estudianteId) + 1;

  return {
    estudiante,
    curso,
    materiasBoletin,
    promedioGeneral,
    puesto: puesto > 0 ? puesto : 1,
    totalEstudiantesCurso: compañeros.length,
    aprobadas: materiasBoletin.filter(m => m.estado === 'Aprobado').length,
    reprobadas: materiasBoletin.filter(m => m.estado === 'Reprobado').length
  };
}

// 8. Métricas Globales para el Dashboard
export function getDashboardMetrics() {
  const estudiantes = get(STORAGE_KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES);
  const materias = get(STORAGE_KEYS.MATERIAS, INITIAL_MATERIAS);
  const docentes = get(STORAGE_KEYS.DOCENTES, INITIAL_DOCENTES);
  const cursos = get(STORAGE_KEYS.CURSOS, INITIAL_CURSOS);
  const califs = get(STORAGE_KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES);

  const totalNotas = califs.length;
  const aprobadas = califs.filter(c => c.notaFinal >= 51).length;
  const tasaAprobacion = totalNotas > 0 ? Math.round((aprobadas / totalNotas) * 100) : 100;

  const promedioGlobal = totalNotas > 0 
    ? Math.round(califs.reduce((acc, curr) => acc + curr.notaFinal, 0) / totalNotas)
    : 0;

  // Cuadro de Honor (Top 5 estudiantes)
  const rankingEstudiantes = estudiantes.map(est => {
    const notasEst = califs.filter(c => c.estudianteId === est.id);
    const prom = notasEst.length > 0 
      ? Math.round(notasEst.reduce((a, b) => a + b.notaFinal, 0) / notasEst.length)
      : 0;
    return {
      ...est,
      promedio: prom,
      totalMateriasEvaluadas: notasEst.length
    };
  }).filter(e => e.promedio > 0).sort((a, b) => b.promedio - a.promedio).slice(0, 5);

  // Estudiantes en riesgo académico (nota < 51)
  const estudiantesEnRiesgo = estudiantes.map(est => {
    const notasEst = califs.filter(c => c.estudianteId === est.id);
    const reprobadasCount = notasEst.filter(c => c.notaFinal < 51).length;
    const prom = notasEst.length > 0 ? Math.round(notasEst.reduce((a, b) => a + b.notaFinal, 0) / notasEst.length) : 0;
    return {
      ...est,
      promedio: prom,
      materiasReprobadas: reprobadasCount
    };
  }).filter(e => e.materiasReprobadas > 0 || (e.promedio > 0 && e.promedio < 51));

  return {
    totalEstudiantes: estudiantes.length,
    totalDocentes: docentes.length,
    totalMaterias: materias.length,
    totalCursos: cursos.length,
    promedioGlobal,
    tasaAprobacion,
    cuadroDeHonor: rankingEstudiantes,
    estudiantesEnRiesgo
  };
}

// 9. Exportación e Importación de Base de Datos para el Backend
export function exportDatabaseJSON() {
  const data = {
    colegio: get(STORAGE_KEYS.COLEGIO, INITIAL_COLEGIO),
    cursos: get(STORAGE_KEYS.CURSOS, INITIAL_CURSOS),
    materias: get(STORAGE_KEYS.MATERIAS, INITIAL_MATERIAS),
    docentes: get(STORAGE_KEYS.DOCENTES, INITIAL_DOCENTES),
    estudiantes: get(STORAGE_KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES),
    calificaciones: get(STORAGE_KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES),
    metadata: {
      sistema: "SIGEN-EDU",
      version: "1.0.0",
      fechaExportacion: new Date().toISOString(),
      arquitectura: "Relacional / PostgreSQL & MongoDB Ready"
    }
  };
  return JSON.stringify(data, null, 2);
}

export function importDatabaseJSON(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (data.colegio) set(STORAGE_KEYS.COLEGIO, data.colegio);
    if (data.cursos) set(STORAGE_KEYS.CURSOS, data.cursos);
    if (data.materias) set(STORAGE_KEYS.MATERIAS, data.materias);
    if (data.docentes) set(STORAGE_KEYS.DOCENTES, data.docentes);
    if (data.estudiantes) set(STORAGE_KEYS.ESTUDIANTES, data.estudiantes);
    if (data.calificaciones) set(STORAGE_KEYS.CALIFICACIONES, data.calificaciones);
    return { success: true, message: 'Base de datos importada exitosamente.' };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

export function resetToSeedData() {
  set(STORAGE_KEYS.COLEGIO, INITIAL_COLEGIO);
  set(STORAGE_KEYS.CURSOS, INITIAL_CURSOS);
  set(STORAGE_KEYS.MATERIAS, INITIAL_MATERIAS);
  set(STORAGE_KEYS.DOCENTES, INITIAL_DOCENTES);
  set(STORAGE_KEYS.ESTUDIANTES, INITIAL_ESTUDIANTES);
  set(STORAGE_KEYS.CALIFICACIONES, INITIAL_CALIFICACIONES);
  return true;
}

// Generador de Scripts SQL DDL para PostgreSQL/MySQL (Backend Ready)
export function generateSQLDDL() {
  return `-- ==========================================================
-- SIGEN-EDU: SCRIPT DDL PARA BASE DE DATOS POSTGRESQL / MYSQL
-- Arquitectura de Tablas Relacionales para el Backend
-- ==========================================================

CREATE TABLE colegios (
    id VARCHAR(30) PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    codigo_sie VARCHAR(20) UNIQUE NOT NULL,
    gestion INT NOT NULL DEFAULT 2026,
    sistema_evaluacion VARCHAR(30) NOT NULL DEFAULT 'Trimestral',
    nota_minima INT NOT NULL DEFAULT 51,
    direccion TEXT,
    director VARCHAR(120)
);

CREATE TABLE cursos (
    id VARCHAR(30) PRIMARY KEY,
    nivel VARCHAR(20) NOT NULL CHECK (nivel IN ('Primaria', 'Secundaria')),
    grado INT NOT NULL CHECK (grado BETWEEN 1 AND 6),
    paralelo VARCHAR(5) NOT NULL,
    nombre VARCHAR(80) NOT NULL,
    tutor_id VARCHAR(30)
);

CREATE TABLE materias (
    id VARCHAR(30) PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    nivel VARCHAR(20) NOT NULL CHECK (nivel IN ('Primaria', 'Secundaria')),
    area VARCHAR(50) NOT NULL,
    horas_semanales INT NOT NULL DEFAULT 4,
    color VARCHAR(20)
);

CREATE TABLE docentes (
    id VARCHAR(30) PRIMARY KEY,
    ci VARCHAR(20) UNIQUE NOT NULL,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    especialidad VARCHAR(120),
    email VARCHAR(100) UNIQUE,
    telefono VARCHAR(20),
    carga_horaria INT DEFAULT 30,
    estado VARCHAR(20) DEFAULT 'Activo'
);

CREATE TABLE estudiantes (
    id VARCHAR(30) PRIMARY KEY,
    rude VARCHAR(30) UNIQUE NOT NULL,
    ci VARCHAR(20) UNIQUE,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(80) NOT NULL,
    curso_id VARCHAR(30) REFERENCES cursos(id) ON DELETE CASCADE,
    nivel VARCHAR(20) NOT NULL,
    fecha_nacimiento DATE,
    genero CHAR(1),
    tutor_nombre VARCHAR(120),
    tutor_telefono VARCHAR(20),
    estado VARCHAR(20) DEFAULT 'Regular',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE calificaciones (
    id VARCHAR(50) PRIMARY KEY,
    estudiante_id VARCHAR(30) REFERENCES estudiantes(id) ON DELETE CASCADE,
    materia_id VARCHAR(30) REFERENCES materias(id) ON DELETE CASCADE,
    curso_id VARCHAR(30) REFERENCES cursos(id) ON DELETE CASCADE,
    periodo VARCHAR(10) NOT NULL CHECK (periodo IN ('T1', 'T2', 'T3')),
    saber NUMERIC(5,2) DEFAULT 0 CHECK (saber BETWEEN 0 AND 35),
    hacer NUMERIC(5,2) DEFAULT 0 CHECK (hacer BETWEEN 0 AND 35),
    ser_decidir NUMERIC(5,2) DEFAULT 0 CHECK (ser_decidir BETWEEN 0 AND 20),
    auto NUMERIC(5,2) DEFAULT 0 CHECK (auto BETWEEN 0 AND 10),
    nota_final INT NOT NULL CHECK (nota_final BETWEEN 0 AND 100),
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('Aprobado', 'Reprobado')),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_est_mat_per UNIQUE (estudiante_id, materia_id, periodo)
);

CREATE INDEX idx_calif_est ON calificaciones(estudiante_id);
CREATE INDEX idx_calif_mat ON calificaciones(materia_id);
CREATE INDEX idx_calif_cur ON calificaciones(curso_id);
`;
}
