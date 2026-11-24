/* ============================================
   SIGEN-EDU — SEED DATA (PRIMARIA Y SECUNDARIA)
   Modelo de Datos Preparado para Base de Datos Relacional y Backend
   ============================================ */

export const INITIAL_COLEGIO = {
  id: "COL-001",
  nombre: "Colegio Nacional San Simón de Ayacucho",
  lema: "Ciencia, Disciplina y Superación",
  codigoSie: "40730018",
  gestion: 2026,
  sistemaEvaluacion: "Trimestral", // 1er, 2do, 3er Trimestre
  notaMinimaAprobacion: 51,
  notaMaxima: 100,
  niveles: ["Primaria", "Secundaria"],
  trimestreActivo: "T1", // T1, T2, T3
  direccion: "Av. Camacho N° 1485, Casco Urbano Central",
  director: "M. Sc. Roberto Alarcón Miranda"
};

export const INITIAL_CURSOS = [
  // Primaria (1ro a 6to, Paralelos A y B)
  { id: "PRI-1A", nivel: "Primaria", grado: 1, paralelo: "A", nombre: "1° de Primaria A", tutorId: "DOC-001" },
  { id: "PRI-1B", nivel: "Primaria", grado: 1, paralelo: "B", nombre: "1° de Primaria B", tutorId: "DOC-002" },
  { id: "PRI-2A", nivel: "Primaria", grado: 2, paralelo: "A", nombre: "2° de Primaria A", tutorId: "DOC-001" },
  { id: "PRI-3A", nivel: "Primaria", grado: 3, paralelo: "A", nombre: "3° de Primaria A", tutorId: "DOC-003" },
  { id: "PRI-4A", nivel: "Primaria", grado: 4, paralelo: "A", nombre: "4° de Primaria A", tutorId: "DOC-004" },
  { id: "PRI-5A", nivel: "Primaria", grado: 5, paralelo: "A", nombre: "5° de Primaria A", tutorId: "DOC-005" },
  { id: "PRI-6A", nivel: "Primaria", grado: 6, paralelo: "A", nombre: "6° de Primaria A", tutorId: "DOC-006" },

  // Secundaria (1ro a 6to, Paralelos A y B)
  { id: "SEC-1A", nivel: "Secundaria", grado: 1, paralelo: "A", nombre: "1° de Secundaria A", tutorId: "DOC-007" },
  { id: "SEC-2A", nivel: "Secundaria", grado: 2, paralelo: "A", nombre: "2° de Secundaria A", tutorId: "DOC-008" },
  { id: "SEC-3A", nivel: "Secundaria", grado: 3, paralelo: "A", nombre: "3° de Secundaria A", tutorId: "DOC-009" },
  { id: "SEC-4A", nivel: "Secundaria", grado: 4, paralelo: "A", nombre: "4° de Secundaria A", tutorId: "DOC-010" },
  { id: "SEC-4B", nivel: "Secundaria", grado: 4, paralelo: "B", nombre: "4° de Secundaria B", tutorId: "DOC-011" },
  { id: "SEC-5A", nivel: "Secundaria", grado: 5, paralelo: "A", nombre: "5° de Secundaria A", tutorId: "DOC-012" },
  { id: "SEC-6A", nivel: "Secundaria", grado: 6, paralelo: "A", nombre: "6° de Secundaria A", tutorId: "DOC-013" }
];

export const INITIAL_MATERIAS = [
  // Materias Primaria
  { id: "MAT-PRI-101", codigo: "MAT-P", nombre: "Matemática Aplicada", nivel: "Primaria", area: "Exactas", horasSemanales: 6, color: "#A81C57" },
  { id: "MAT-PRI-102", codigo: "LEN-P", nombre: "Lenguaje y Comunicación", nivel: "Primaria", area: "Humanidades", horasSemanales: 6, color: "#C92A6B" },
  { id: "MAT-PRI-103", codigo: "CNA-P", nombre: "Ciencias Naturales", nivel: "Primaria", area: "Ciencias", horasSemanales: 4, color: "#10B981" },
  { id: "MAT-PRI-104", codigo: "CSO-P", nombre: "Ciencias Sociales", nivel: "Primaria", area: "Sociales", horasSemanales: 4, color: "#F59E0B" },
  { id: "MAT-PRI-105", codigo: "ART-P", nombre: "Artes Plásticas y Visuales", nivel: "Primaria", area: "Expresión", horasSemanales: 2, color: "#8B5CF6" },
  { id: "MAT-PRI-106", codigo: "EDF-P", nombre: "Educación Física y Deportes", nivel: "Primaria", area: "Deportes", horasSemanales: 2, color: "#06B6D4" },
  { id: "MAT-PRI-107", codigo: "ING-P", nombre: "Lengua Extranjera (Inglés)", nivel: "Primaria", area: "Idiomas", horasSemanales: 3, color: "#3B82F6" },
  { id: "MAT-PRI-108", codigo: "VAL-P", nombre: "Valores, Espiritualidad y Religiones", nivel: "Primaria", area: "Humanidades", horasSemanales: 2, color: "#EC4899" },

  // Materias Secundaria
  { id: "MAT-SEC-201", codigo: "MAT-S", nombre: "Matemáticas y Álgebra", nivel: "Secundaria", area: "Exactas", horasSemanales: 6, color: "#A81C57" },
  { id: "MAT-SEC-202", codigo: "FIS-S", nombre: "Física Fundamental", nivel: "Secundaria", area: "Exactas", horasSemanales: 4, color: "#7E1844" },
  { id: "MAT-SEC-203", codigo: "QUI-S", nombre: "Química General y Orgánica", nivel: "Secundaria", area: "Ciencias", horasSemanales: 4, color: "#0D9488" },
  { id: "MAT-SEC-204", codigo: "BIO-S", nombre: "Biología y Geografía", nivel: "Secundaria", area: "Ciencias", horasSemanales: 4, color: "#10B981" },
  { id: "MAT-SEC-205", codigo: "LIT-S", nombre: "Lengua Castellana y Literatura", nivel: "Secundaria", area: "Humanidades", horasSemanales: 5, color: "#C92A6B" },
  { id: "MAT-SEC-206", codigo: "HIS-S", nombre: "Ciencias Sociales e Historia", nivel: "Secundaria", area: "Sociales", horasSemanales: 4, color: "#F59E0B" },
  { id: "MAT-SEC-207", codigo: "FIL-S", nombre: "Filosofía y Psicología", nivel: "Secundaria", area: "Humanidades", horasSemanales: 3, color: "#8B5CF6" },
  { id: "MAT-SEC-208", codigo: "ING-S", nombre: "Lengua Extranjera (Inglés Avanzado)", nivel: "Secundaria", area: "Idiomas", horasSemanales: 4, color: "#3B82F6" },
  { id: "MAT-SEC-209", codigo: "ART-S", nombre: "Artes Plásticas y Dibujo Técnico", nivel: "Secundaria", area: "Expresión", horasSemanales: 2, color: "#EC4899" },
  { id: "MAT-SEC-210", codigo: "EDF-S", nombre: "Educación Física y Deportes", nivel: "Secundaria", area: "Deportes", horasSemanales: 2, color: "#06B6D4" },
  { id: "MAT-SEC-211", codigo: "ROB-S", nombre: "Computación, Programación y Robótica", nivel: "Secundaria", area: "Tecnología", horasSemanales: 3, color: "#E64E8C" }
];

export const INITIAL_DOCENTES = [
  {
    id: "DOC-001",
    ci: "4892019-LP",
    nombres: "María Elena",
    apellidos: "Gutiérrez Flores",
    especialidad: "Educación Primaria Comunitaria",
    email: "m.gutierrez@ayacucho.edu.bo",
    telefono: "71542890",
    materiasAsignadas: ["MAT-PRI-101", "MAT-PRI-102", "MAT-PRI-103"],
    cursosAsignados: ["PRI-1A", "PRI-2A"],
    cargaHoraria: 32,
    estado: "Activo"
  },
  {
    id: "DOC-002",
    ci: "5129840-LP",
    nombres: "Carlos Alberto",
    apellidos: "Mendoza Quispe",
    especialidad: "Educación Primaria y Lenguaje",
    email: "c.mendoza@ayacucho.edu.bo",
    telefono: "72091432",
    materiasAsignadas: ["MAT-PRI-102", "MAT-PRI-104"],
    cursosAsignados: ["PRI-1B", "PRI-3A"],
    cargaHoraria: 28,
    estado: "Activo"
  },
  {
    id: "DOC-003",
    ci: "6048123-LP",
    nombres: "Patricia Roxana",
    apellidos: "Vargas Choque",
    especialidad: "Ciencias Exactas - Matemáticas",
    email: "p.vargas@ayacucho.edu.bo",
    telefono: "76501928",
    materiasAsignadas: ["MAT-PRI-101", "MAT-SEC-201"],
    cursosAsignados: ["PRI-3A", "SEC-3A", "SEC-4A"],
    cargaHoraria: 36,
    estado: "Activo"
  },
  {
    id: "DOC-004",
    ci: "4390124-LP",
    nombres: "Javier Gonzalo",
    apellidos: "Paredes Mamani",
    especialidad: "Física y Química",
    email: "j.paredes@ayacucho.edu.bo",
    telefono: "70194820",
    materiasAsignadas: ["MAT-SEC-202", "MAT-SEC-203"],
    cursosAsignados: ["SEC-4A", "SEC-4B", "SEC-5A", "SEC-6A"],
    cargaHoraria: 32,
    estado: "Activo"
  },
  {
    id: "DOC-005",
    ci: "5910283-LP",
    nombres: "Claudia Ximena",
    apellidos: "Torrez Aguilar",
    especialidad: "Literatura y Lengua Castellana",
    email: "c.torrez@ayacucho.edu.bo",
    telefono: "73204918",
    materiasAsignadas: ["MAT-SEC-205"],
    cursosAsignados: ["SEC-3A", "SEC-4A", "SEC-4B"],
    cargaHoraria: 30,
    estado: "Activo"
  },
  {
    id: "DOC-006",
    ci: "6829104-LP",
    nombres: "René Marcelo",
    apellidos: "Callisaya Huanca",
    especialidad: "Biología y Ciencias Naturales",
    email: "r.callisaya@ayacucho.edu.bo",
    telefono: "78910243",
    materiasAsignadas: ["MAT-SEC-204"],
    cursosAsignados: ["SEC-4A", "SEC-5A", "SEC-6A"],
    cargaHoraria: 24,
    estado: "Activo"
  },
  {
    id: "DOC-007",
    ci: "7019284-LP",
    nombres: "Fernando Andrés",
    apellidos: "Silva Encinas",
    especialidad: "Tecnología, Informática y Robótica",
    email: "f.silva@ayacucho.edu.bo",
    telefono: "79102847",
    materiasAsignadas: ["MAT-SEC-211"],
    cursosAsignados: ["SEC-3A", "SEC-4A", "SEC-5A", "SEC-6A"],
    cargaHoraria: 28,
    estado: "Activo"
  },
  {
    id: "DOC-008",
    ci: "5820194-LP",
    nombres: "Gabriela Lucía",
    apellidos: "Aramayo Morales",
    especialidad: "Lenguas Extranjeras (Inglés)",
    email: "g.aramayo@ayacucho.edu.bo",
    telefono: "72591038",
    materiasAsignadas: ["MAT-PRI-107", "MAT-SEC-208"],
    cursosAsignados: ["PRI-5A", "SEC-4A", "SEC-6A"],
    cargaHoraria: 26,
    estado: "Activo"
  }
];

export const INITIAL_ESTUDIANTES = [
  // Curso SEC-4A (4to de Secundaria A) - Caso de Estudio Principal
  {
    id: "EST-SEC-001",
    rude: "807300182022001",
    ci: "10928341-LP",
    nombres: "Mateo Sebastián",
    apellidos: "Aruquipa Condori",
    cursoId: "SEC-4A",
    nivel: "Secundaria",
    fechaNacimiento: "2010-04-15",
    genero: "M",
    tutorNombre: "Gonzalo Aruquipa",
    tutorTelefono: "71234567",
    estado: "Regular",
    observaciones: "Estudiante destacado en ciencias y matemáticas."
  },
  {
    id: "EST-SEC-002",
    rude: "807300182022002",
    ci: "11029384-LP",
    nombres: "Valeria Sofía",
    apellidos: "Calderón Mendoza",
    cursoId: "SEC-4A",
    nivel: "Secundaria",
    fechaNacimiento: "2010-08-22",
    genero: "F",
    tutorNombre: "Patricia Mendoza",
    tutorTelefono: "72345678",
    estado: "Regular",
    observaciones: "Excelente participación en actividades académicas."
  },
  {
    id: "EST-SEC-003",
    rude: "807300182022003",
    ci: "10839201-LP",
    nombres: "Diego Alejandro",
    apellidos: "Flores Mamani",
    cursoId: "SEC-4A",
    nivel: "Secundaria",
    fechaNacimiento: "2009-12-05",
    genero: "M",
    tutorNombre: "Mario Flores",
    tutorTelefono: "73456789",
    estado: "Regular",
    observaciones: "Requiere reforzamiento en física y química."
  },
  {
    id: "EST-SEC-004",
    rude: "807300182022004",
    ci: "11293847-LP",
    nombres: "Camila Belén",
    apellidos: "Iriarte Loza",
    cursoId: "SEC-4A",
    nivel: "Secundaria",
    fechaNacimiento: "2010-03-18",
    genero: "F",
    tutorNombre: "Elena Loza",
    tutorTelefono: "74567890",
    estado: "Regular",
    observaciones: "Mención de honor en el 1er Trimestre."
  },
  {
    id: "EST-SEC-005",
    rude: "807300182022005",
    ci: "10748392-LP",
    nombres: "Joaquín Ignacio",
    apellidos: "Montaño Quispe",
    cursoId: "SEC-4A",
    nivel: "Secundaria",
    fechaNacimiento: "2010-11-30",
    genero: "M",
    tutorNombre: "Rosario Quispe",
    tutorTelefono: "75678901",
    estado: "Regular",
    observaciones: "Alerta de riesgo académico en matemáticas."
  },
  {
    id: "EST-SEC-006",
    rude: "807300182022006",
    ci: "11384920-LP",
    nombres: "Luciana Nicole",
    apellidos: "Ramos Gutiérrez",
    cursoId: "SEC-4A",
    nivel: "Secundaria",
    fechaNacimiento: "2010-06-12",
    genero: "F",
    tutorNombre: "Fernando Ramos",
    tutorTelefono: "76789012",
    estado: "Regular",
    observaciones: "Buen desempeño general."
  },

  // Curso PRI-3A (3ro de Primaria A)
  {
    id: "EST-PRI-101",
    rude: "807300182024001",
    ci: "13948201-LP",
    nombres: "Lucas Gabriel",
    apellidos: "Alvarez Ticona",
    cursoId: "PRI-3A",
    nivel: "Primaria",
    fechaNacimiento: "2017-02-14",
    genero: "M",
    tutorNombre: "Sonia Ticona",
    tutorTelefono: "77890123",
    estado: "Regular",
    observaciones: "Muy participativo y creativo."
  },
  {
    id: "EST-PRI-102",
    rude: "807300182024002",
    ci: "14019283-LP",
    nombres: "Martina Isabel",
    apellidos: "Bautista Rojas",
    cursoId: "PRI-3A",
    nivel: "Primaria",
    fechaNacimiento: "2017-07-29",
    genero: "F",
    tutorNombre: "David Bautista",
    tutorTelefono: "78901234",
    estado: "Regular",
    observaciones: "Excelente habilidad lectora."
  },
  {
    id: "EST-PRI-103",
    rude: "807300182024003",
    ci: "13847291-LP",
    nombres: "Álvaro Daniel",
    apellidos: "Cusi Mamani",
    cursoId: "PRI-3A",
    nivel: "Primaria",
    fechaNacimiento: "2017-10-03",
    genero: "M",
    tutorNombre: "Ana Mamani",
    tutorTelefono: "79012345",
    estado: "Regular",
    observaciones: "Requiere seguimiento en caligrafía."
  }
];

// Calificaciones detalladas por Dimensiones Escolares
// Saber (max 35), Hacer (max 35), Ser-Decidir (max 20), Autoevaluación (max 10) -> Total 100
export const INITIAL_CALIFICACIONES = [
  // --- SEC-4A // Matemáticas (MAT-SEC-201) ---
  // T1
  { id: "CAL-001", estudianteId: "EST-SEC-001", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T1", saber: 32, hacer: 33, serDecidir: 19, auto: 9, notaFinal: 93, estado: "Aprobado" },
  { id: "CAL-002", estudianteId: "EST-SEC-002", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T1", saber: 30, hacer: 31, serDecidir: 18, auto: 9, notaFinal: 88, estado: "Aprobado" },
  { id: "CAL-003", estudianteId: "EST-SEC-003", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T1", saber: 18, hacer: 20, serDecidir: 12, auto: 6, notaFinal: 56, estado: "Aprobado" },
  { id: "CAL-004", estudianteId: "EST-SEC-004", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T1", saber: 34, hacer: 34, serDecidir: 20, auto: 10, notaFinal: 98, estado: "Aprobado" },
  { id: "CAL-005", estudianteId: "EST-SEC-005", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T1", saber: 14, hacer: 15, serDecidir: 11, auto: 5, notaFinal: 45, estado: "Reprobado" },
  { id: "CAL-006", estudianteId: "EST-SEC-006", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T1", saber: 26, hacer: 27, serDecidir: 16, auto: 8, notaFinal: 77, estado: "Aprobado" },

  // T2
  { id: "CAL-007", estudianteId: "EST-SEC-001", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T2", saber: 33, hacer: 34, serDecidir: 19, auto: 9, notaFinal: 95, estado: "Aprobado" },
  { id: "CAL-008", estudianteId: "EST-SEC-002", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T2", saber: 31, hacer: 32, serDecidir: 18, auto: 9, notaFinal: 90, estado: "Aprobado" },
  { id: "CAL-009", estudianteId: "EST-SEC-003", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T2", saber: 16, hacer: 18, serDecidir: 12, auto: 6, notaFinal: 52, estado: "Aprobado" },
  { id: "CAL-010", estudianteId: "EST-SEC-004", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T2", saber: 34, hacer: 35, serDecidir: 20, auto: 10, notaFinal: 99, estado: "Aprobado" },
  { id: "CAL-011", estudianteId: "EST-SEC-005", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T2", saber: 16, hacer: 16, serDecidir: 12, auto: 5, notaFinal: 49, estado: "Reprobado" },
  { id: "CAL-012", estudianteId: "EST-SEC-006", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T2", saber: 28, hacer: 27, serDecidir: 17, auto: 8, notaFinal: 80, estado: "Aprobado" },

  // T3
  { id: "CAL-013", estudianteId: "EST-SEC-001", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T3", saber: 31, hacer: 33, serDecidir: 19, auto: 9, notaFinal: 92, estado: "Aprobado" },
  { id: "CAL-014", estudianteId: "EST-SEC-002", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T3", saber: 30, hacer: 31, serDecidir: 19, auto: 9, notaFinal: 89, estado: "Aprobado" },
  { id: "CAL-015", estudianteId: "EST-SEC-003", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T3", saber: 17, hacer: 19, serDecidir: 13, auto: 7, notaFinal: 56, estado: "Aprobado" },
  { id: "CAL-016", estudianteId: "EST-SEC-004", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T3", saber: 35, hacer: 34, serDecidir: 20, auto: 10, notaFinal: 99, estado: "Aprobado" },
  { id: "CAL-017", estudianteId: "EST-SEC-005", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T3", saber: 18, hacer: 19, serDecidir: 13, auto: 6, notaFinal: 56, estado: "Aprobado" },
  { id: "CAL-018", estudianteId: "EST-SEC-006", materiaId: "MAT-SEC-201", cursoId: "SEC-4A", periodo: "T3", saber: 27, hacer: 28, serDecidir: 18, auto: 8, notaFinal: 81, estado: "Aprobado" },

  // --- SEC-4A // Física (MAT-SEC-202) --- T1, T2, T3
  { id: "CAL-019", estudianteId: "EST-SEC-001", materiaId: "MAT-SEC-202", cursoId: "SEC-4A", periodo: "T1", saber: 30, hacer: 32, serDecidir: 18, auto: 8, notaFinal: 88, estado: "Aprobado" },
  { id: "CAL-020", estudianteId: "EST-SEC-001", materiaId: "MAT-SEC-202", cursoId: "SEC-4A", periodo: "T2", saber: 32, hacer: 31, serDecidir: 19, auto: 9, notaFinal: 91, estado: "Aprobado" },
  { id: "CAL-021", estudianteId: "EST-SEC-001", materiaId: "MAT-SEC-202", cursoId: "SEC-4A", periodo: "T3", saber: 33, hacer: 33, serDecidir: 19, auto: 9, notaFinal: 94, estado: "Aprobado" },
  { id: "CAL-022", estudianteId: "EST-SEC-004", materiaId: "MAT-SEC-202", cursoId: "SEC-4A", periodo: "T1", saber: 33, hacer: 34, serDecidir: 19, auto: 10, notaFinal: 96, estado: "Aprobado" },
  { id: "CAL-023", estudianteId: "EST-SEC-005", materiaId: "MAT-SEC-202", cursoId: "SEC-4A", periodo: "T1", saber: 15, hacer: 16, serDecidir: 12, auto: 5, notaFinal: 48, estado: "Reprobado" },

  // --- SEC-4A // Literatura (MAT-SEC-205) --- T1
  { id: "CAL-024", estudianteId: "EST-SEC-001", materiaId: "MAT-SEC-205", cursoId: "SEC-4A", periodo: "T1", saber: 31, hacer: 33, serDecidir: 19, auto: 9, notaFinal: 92, estado: "Aprobado" },
  { id: "CAL-025", estudianteId: "EST-SEC-002", materiaId: "MAT-SEC-205", cursoId: "SEC-4A", periodo: "T1", saber: 33, hacer: 34, serDecidir: 20, auto: 9, notaFinal: 96, estado: "Aprobado" },
  { id: "CAL-026", estudianteId: "EST-SEC-003", materiaId: "MAT-SEC-205", cursoId: "SEC-4A", periodo: "T1", saber: 25, hacer: 26, serDecidir: 15, auto: 8, notaFinal: 74, estado: "Aprobado" },

  // --- PRI-3A // Matemática Primaria (MAT-PRI-101) --- T1
  { id: "CAL-027", estudianteId: "EST-PRI-101", materiaId: "MAT-PRI-101", cursoId: "PRI-3A", periodo: "T1", saber: 31, hacer: 32, serDecidir: 19, auto: 9, notaFinal: 91, estado: "Aprobado" },
  { id: "CAL-028", estudianteId: "EST-PRI-102", materiaId: "MAT-PRI-101", cursoId: "PRI-3A", periodo: "T1", saber: 34, hacer: 33, serDecidir: 20, auto: 10, notaFinal: 97, estado: "Aprobado" },
  { id: "CAL-029", estudianteId: "EST-PRI-103", materiaId: "MAT-PRI-101", cursoId: "PRI-3A", periodo: "T1", saber: 20, hacer: 22, serDecidir: 14, auto: 7, notaFinal: 63, estado: "Aprobado" }
];
