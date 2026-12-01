/* ==========================================================================
   SIGAN-MERCED — DATOS SEMILLA INSTITUCIONALES (VERSIÓN FRONTEND STANDALONE)
   Unidad Educativa "La Merced B" • RUE/SIE: 80730166 • Turno Tarde
   Secundaria Comunitaria Productiva — Modalidad Humanística Regular (Ley 070)
   ========================================================================== */

export const INITIAL_INSTITUCION = {
  id: 'UE-80730166',
  nombre: 'Unidad Educativa "La Merced B"',
  nombreCorto: 'U.E. La Merced B',
  objetivoSistema: 'Gestionar de forma integral y centralizada el padrón estudiantil RUDE, las calificaciones trimestrales, el seguimiento de asesorías de curso y la emisión de libretas electrónicas de nivel secundario en la Unidad Educativa "La Merced B".',
  lema: 'Disciplina, Ciencia y Compromiso Comunitario',
  logoUrl: '/logo-merced.jpg',
  codigoRue: '80730166',
  codigoEdificioEscolar: '80730052',
  turno: 'Tarde',
  nivel: 'Secundaria Comunitaria Productiva',
  modalidad: 'Humanístico Regular (Ley N° 070)',
  dependencia: 'Fiscal / Estatal (Gratuita — Sin cobro de matrículas)',
  distritoEducativo: 'La Paz - 3',
  macrodistrito: 'Periférica',
  zona: 'Zona Villa La Merced',
  departamento: 'La Paz - Bolivia',
  direccion: 'Calle 4, entre Av. Periférica y Av. Costanera, Zona Villa La Merced',
  referenciaUbicacion: 'Macrodistrito Periférica (próximo a Villa El Carmen / Av. Periférica), Municipio Nuestra Señora de La Paz',
  latitud: -16.46632,
  longitud: -68.11900,
  coordenadasDMS: '16° 27\' 59" S, 68° 07\' 08" O',
  googleMapsUrl: 'https://www.google.com/maps?q=-16.46632,-68.11900',
  directorActual: 'Lic. Nelson Boris Monzón',
  cargoAutoridad: 'Director Institucional en Ejercicio',
  resolucionMinisterial: 'R.M. N° 0001/2026 — Subsistema de Educación Regular',
  gestionActiva: 2026,
  trimestreActivo: 'T2',
  notaMinimaAprobacion: 51,
  notaMaxima: 100,
  rangoRiesgoMin: 40,
  rangoRiesgoMax: 50
};

export const INITIAL_CIERRES_TRIMESTRE = {
  T1: {
    periodo: 'T1',
    nombre: '1er Trimestre',
    cerrado: true,
    publicado: true,
    fechaCierre: '2026-05-15 18:15',
    cerradoPor: 'Lic. Nelson Boris Monzón'
  },
  T2: {
    periodo: 'T2',
    nombre: '2do Trimestre',
    cerrado: false,
    publicado: false,
    fechaCierre: null,
    cerradoPor: null
  },
  T3: {
    periodo: 'T3',
    nombre: '3er Trimestre',
    cerrado: false,
    publicado: false,
    fechaCierre: null,
    cerradoPor: null
  }
};

// Malla Curricular Humanística de Secundaria (Ley 070 — 14 Asignaturas Oficiales)
export const INITIAL_MATERIAS = [
  {
    id: 'MAT-01',
    orden: 1,
    codigo: 'COM-LEN',
    nombre: 'Comunicación y Lenguajes (Lengua Castellana y Originaria)',
    nombreCorto: 'Com. y Lenguajes',
    campo: 'Comunidad y Sociedad',
    horasSemanales: 5,
    color: '#C92A6B'
  },
  {
    id: 'MAT-02',
    orden: 2,
    codigo: 'LEN-EXT',
    nombre: 'Lengua Extranjera (Inglés)',
    nombreCorto: 'Inglés',
    campo: 'Comunidad y Sociedad',
    horasSemanales: 3,
    color: '#3B82F6'
  },
  {
    id: 'MAT-03',
    orden: 3,
    codigo: 'CIE-SOC',
    nombre: 'Ciencias Sociales',
    nombreCorto: 'Ciencias Sociales',
    campo: 'Comunidad y Sociedad',
    horasSemanales: 4,
    color: '#F59E0B'
  },
  {
    id: 'MAT-04',
    orden: 4,
    codigo: 'EDU-FIS',
    nombre: 'Educación Física y Deportes',
    nombreCorto: 'Educación Física',
    campo: 'Comunidad y Sociedad',
    horasSemanales: 2,
    color: '#06B6D4'
  },
  {
    id: 'MAT-05',
    orden: 5,
    codigo: 'EDU-MUS',
    nombre: 'Educación Musical',
    nombreCorto: 'Educación Musical',
    campo: 'Comunidad y Sociedad',
    horasSemanales: 2,
    color: '#EC4899'
  },
  {
    id: 'MAT-06',
    orden: 6,
    codigo: 'ART-PLA',
    nombre: 'Artes Plásticas y Visuales',
    nombreCorto: 'Artes Plásticas',
    campo: 'Comunidad y Sociedad',
    horasSemanales: 2,
    color: '#A855F7'
  },
  {
    id: 'MAT-07',
    orden: 7,
    codigo: 'MAT-GEN',
    nombre: 'Matemática',
    nombreCorto: 'Matemática',
    campo: 'Ciencia, Tecnología y Producción',
    horasSemanales: 5,
    color: '#A81C57'
  },
  {
    id: 'MAT-08',
    orden: 8,
    codigo: 'TEC-GEN',
    nombre: 'Técnica Tecnológica General',
    nombreCorto: 'Técnica Tecnológica',
    campo: 'Ciencia, Tecnología y Producción',
    horasSemanales: 4,
    color: '#E64E8C'
  },
  {
    id: 'MAT-09',
    orden: 9,
    codigo: 'BIO-GEO',
    nombre: 'Ciencias Naturales: Biología - Geografía',
    nombreCorto: 'Biología - Geografía',
    campo: 'Vida, Tierra y Territorio',
    horasSemanales: 4,
    color: '#10B981'
  },
  {
    id: 'MAT-10',
    orden: 10,
    codigo: 'FIS-GEN',
    nombre: 'Ciencias Naturales: Física',
    nombreCorto: 'Física',
    campo: 'Vida, Tierra y Territorio',
    horasSemanales: 3,
    color: '#14B8A6'
  },
  {
    id: 'MAT-11',
    orden: 11,
    codigo: 'QUI-GEN',
    nombre: 'Ciencias Naturales: Química',
    nombreCorto: 'Química',
    campo: 'Vida, Tierra y Territorio',
    horasSemanales: 3,
    color: '#0D9488'
  },
  {
    id: 'MAT-12',
    orden: 12,
    codigo: 'COS-FIL',
    nombre: 'Cosmovisiones, Filosofía y Psicología',
    nombreCorto: 'Filosofía y Psicología',
    campo: 'Cosmos y Pensamiento',
    horasSemanales: 2,
    color: '#8B5CF6'
  },
  {
    id: 'MAT-13',
    orden: 13,
    codigo: 'VAL-ESP',
    nombre: 'Valores, Espiritualidad y Religiones',
    nombreCorto: 'Valores y Religiones',
    campo: 'Cosmos y Pensamiento',
    horasSemanales: 2,
    color: '#F43F5E'
  },
  {
    id: 'MAT-14',
    orden: 14,
    codigo: 'ORI-HUM',
    nombre: 'Orientación / Taller de Apoyo Humanístico',
    nombreCorto: 'Orientación Humanística',
    campo: 'Formación Humanística',
    horasSemanales: 2,
    color: '#FBBF24'
  }
];

// Plantel Docente de Secundaria (Turno Tarde)
export const INITIAL_DOCENTES = [
  {
    id: 'DOC-001',
    ci: '6048123-LP',
    rda: '1048291',
    nombres: 'Patricia Roxana',
    apellidos: 'Vargas Choque',
    especialidad: 'Matemática y Física Secundaria',
    email: 'p.vargas@lamercedb.edu.bo',
    telefono: '76501928',
    materiasAsignadas: ['MAT-07', 'MAT-10'],
    cursosAsignados: ['3A', '3B', '4A', '4B', '5A', '6A'],
    cargaHoraria: 96,
    estado: 'Activo'
  },
  {
    id: 'DOC-002',
    ci: '4390124-LP',
    rda: '1029384',
    nombres: 'Javier Gonzalo',
    apellidos: 'Paredes Mamani',
    especialidad: 'Química y Biología - Geografía',
    email: 'j.paredes@lamercedb.edu.bo',
    telefono: '70194820',
    materiasAsignadas: ['MAT-09', 'MAT-11'],
    cursosAsignados: ['4A', '4B', '4C', '5A', '5B', '6A'],
    cargaHoraria: 96,
    estado: 'Activo'
  },
  {
    id: 'DOC-003',
    ci: '5910283-LP',
    rda: '1092831',
    nombres: 'Claudia Ximena',
    apellidos: 'Torrez Aguilar',
    especialidad: 'Comunicación y Lenguajes',
    email: 'c.torrez@lamercedb.edu.bo',
    telefono: '73204918',
    materiasAsignadas: ['MAT-01', 'MAT-14'],
    cursosAsignados: ['1A', '2A', '3A', '4A', '4B', '5A'],
    cargaHoraria: 88,
    estado: 'Activo'
  },
  {
    id: 'DOC-004',
    ci: '5820194-LP',
    rda: '1102938',
    nombres: 'Gabriela Lucía',
    apellidos: 'Aramayo Morales',
    especialidad: 'Lengua Extranjera (Inglés)',
    email: 'g.aramayo@lamercedb.edu.bo',
    telefono: '72591038',
    materiasAsignadas: ['MAT-02'],
    cursosAsignados: ['1A', '1B', '2A', '3A', '4A', '5A', '6A'],
    cargaHoraria: 84,
    estado: 'Activo'
  },
  {
    id: 'DOC-005',
    ci: '5129840-LP',
    rda: '1038472',
    nombres: 'Carlos Alberto',
    apellidos: 'Mendoza Quispe',
    especialidad: 'Ciencias Sociales e Historia',
    email: 'c.mendoza@lamercedb.edu.bo',
    telefono: '72091432',
    materiasAsignadas: ['MAT-03'],
    cursosAsignados: ['2A', '2B', '3A', '3C', '4A', '5C', '6B'],
    cargaHoraria: 88,
    estado: 'Activo'
  },
  {
    id: 'DOC-006',
    ci: '6829104-LP',
    rda: '1084729',
    nombres: 'René Marcelo',
    apellidos: 'Callisaya Huanca',
    especialidad: 'Biología - Geografía y Ciencias Naturales',
    email: 'r.callisaya@lamercedb.edu.bo',
    telefono: '78910243',
    materiasAsignadas: ['MAT-09'],
    cursosAsignados: ['1A', '1B', '1C', '2A', '2B', '2C', '3A'],
    cargaHoraria: 84,
    estado: 'Activo'
  },
  {
    id: 'DOC-007',
    ci: '7019284-LP',
    rda: '1129384',
    nombres: 'Fernando Andrés',
    apellidos: 'Silva Encinas',
    especialidad: 'Técnica Tecnológica General',
    email: 'f.silva@lamercedb.edu.bo',
    telefono: '79102847',
    materiasAsignadas: ['MAT-08'],
    cursosAsignados: ['1A', '2A', '3A', '4A', '5A', '6A', '6C'],
    cargaHoraria: 88,
    estado: 'Activo'
  },
  {
    id: 'DOC-008',
    ci: '4892019-LP',
    rda: '1019283',
    nombres: 'María Elena',
    apellidos: 'Gutiérrez Flores',
    especialidad: 'Cosmovisiones, Filosofía y Psicología',
    email: 'm.gutierrez@lamercedb.edu.bo',
    telefono: '71542890',
    materiasAsignadas: ['MAT-12', 'MAT-13'],
    cursosAsignados: ['3A', '4A', '4C', '5A', '5B', '6A', '6B'],
    cargaHoraria: 80,
    estado: 'Activo'
  },
  {
    id: 'DOC-009',
    ci: '6192837-LP',
    rda: '1148291',
    nombres: 'Álvaro Ramiro',
    apellidos: 'Choquevillca Nina',
    especialidad: 'Educación Física y Deportes',
    email: 'a.choquevillca@lamercedb.edu.bo',
    telefono: '73519284',
    materiasAsignadas: ['MAT-04'],
    cursosAsignados: ['1A', '1C', '2B', '3B', '4A', '5A', '6A'],
    cargaHoraria: 76,
    estado: 'Activo'
  },
  {
    id: 'DOC-010',
    ci: '6401928-LP',
    rda: '1159203',
    nombres: 'Verónica Beatriz',
    apellidos: 'Salazar Loza',
    especialidad: 'Educación Musical y Artes Escénicas',
    email: 'v.salazar@lamercedb.edu.bo',
    telefono: '71928374',
    materiasAsignadas: ['MAT-05'],
    cursosAsignados: ['1B', '2C', '3A', '4A', '5C', '6B'],
    cargaHoraria: 72,
    estado: 'Activo'
  },
  {
    id: 'DOC-011',
    ci: '5719204-LP',
    rda: '1168392',
    nombres: 'Héctor Miguel',
    apellidos: 'Apaza Ticona',
    especialidad: 'Artes Plásticas y Visuales',
    email: 'h.apaza@lamercedb.edu.bo',
    telefono: '74019283',
    materiasAsignadas: ['MAT-06'],
    cursosAsignados: ['1A', '2A', '3C', '4A', '4B', '6C'],
    cargaHoraria: 72,
    estado: 'Activo'
  },
  {
    id: 'DOC-012',
    ci: '6291048-LP',
    rda: '1182930',
    nombres: 'Sonia Maribel',
    apellidos: 'Nina Condori',
    especialidad: 'Matemática Secundaria',
    email: 's.nina@lamercedb.edu.bo',
    telefono: '76291048',
    materiasAsignadas: ['MAT-07'],
    cursosAsignados: ['1A', '1B', '1C', '2A', '2B', '2C', '3C', '4C', '5B', '5C', '6B', '6C'],
    cargaHoraria: 104,
    estado: 'Activo'
  }
];

// 18 Cursos / Paralelos instalados (1° a 6° de Secundaria, paralelos A, B y C)
// Cada paralelo admite de 1 hasta máximo 2 docentes asesores
export const INITIAL_CURSOS = [
  { id: '1A', grado: 1, paralelo: 'A', nombre: '1° de Secundaria A', aula: 'Pabellón A - 101', asesoresIds: ['DOC-006', 'DOC-009'] },
  { id: '1B', grado: 1, paralelo: 'B', nombre: '1° de Secundaria B', aula: 'Pabellón A - 102', asesoresIds: ['DOC-004'] },
  { id: '1C', grado: 1, paralelo: 'C', nombre: '1° de Secundaria C', aula: 'Pabellón A - 103', asesoresIds: ['DOC-012'] },

  { id: '2A', grado: 2, paralelo: 'A', nombre: '2° de Secundaria A', aula: 'Pabellón A - 104', asesoresIds: ['DOC-005'] },
  { id: '2B', grado: 2, paralelo: 'B', nombre: '2° de Secundaria B', aula: 'Pabellón A - 105', asesoresIds: ['DOC-006'] },
  { id: '2C', grado: 2, paralelo: 'C', nombre: '2° de Secundaria C', aula: 'Pabellón A - 106', asesoresIds: ['DOC-010'] },

  { id: '3A', grado: 3, paralelo: 'A', nombre: '3° de Secundaria A', aula: 'Pabellón B - 201', asesoresIds: ['DOC-001', 'DOC-005'] },
  { id: '3B', grado: 3, paralelo: 'B', nombre: '3° de Secundaria B', aula: 'Pabellón B - 202', asesoresIds: ['DOC-009'] },
  { id: '3C', grado: 3, paralelo: 'C', nombre: '3° de Secundaria C', aula: 'Pabellón B - 203', asesoresIds: ['DOC-011'] },

  { id: '4A', grado: 4, paralelo: 'A', nombre: '4° de Secundaria A', aula: 'Pabellón B - 204', asesoresIds: ['DOC-002', 'DOC-003'] },
  { id: '4B', grado: 4, paralelo: 'B', nombre: '4° de Secundaria B', aula: 'Pabellón B - 205', asesoresIds: ['DOC-011'] },
  { id: '4C', grado: 4, paralelo: 'C', nombre: '4° de Secundaria C', aula: 'Pabellón B - 206', asesoresIds: ['DOC-008'] },

  { id: '5A', grado: 5, paralelo: 'A', nombre: '5° de Secundaria A', aula: 'Pabellón C - 301', asesoresIds: ['DOC-007', 'DOC-001'] },
  { id: '5B', grado: 5, paralelo: 'B', nombre: '5° de Secundaria B', aula: 'Pabellón C - 302', asesoresIds: ['DOC-002'] },
  { id: '5C', grado: 5, paralelo: 'C', nombre: '5° de Secundaria C', aula: 'Pabellón C - 303', asesoresIds: ['DOC-010'] },

  { id: '6A', grado: 6, paralelo: 'A', nombre: '6° de Secundaria A', aula: 'Pabellón C - 304', asesoresIds: ['DOC-008', 'DOC-004'] },
  { id: '6B', grado: 6, paralelo: 'B', nombre: '6° de Secundaria B', aula: 'Pabellón C - 305', asesoresIds: ['DOC-005'] },
  { id: '6C', grado: 6, paralelo: 'C', nombre: '6° de Secundaria C', aula: 'Pabellón C - 306', asesoresIds: ['DOC-007'] }
];

// Generación determinista de padrón estudiantil realista en los 18 paralelos (sin matrículas ni aranceles)
const APELLIDOS_BASE = [
  'Alarcón Quispe', 'Condori Mamani', 'Flores Choque', 'Gutiérrez Tarqui', 'Huanca Apaza',
  'Jamachi Mendoza', 'López Bautista', 'Mamani Ticona', 'Quispe Ramos', 'Villca Chura',
  'Aruquipa Condori', 'Calderón Mendoza', 'Iriarte Loza', 'Montaño Quispe', 'Ramos Gutiérrez',
  'Nina Callisaya', 'Poma Limachi', 'Yujra Catari', 'Zeballos Aguilar', 'Copa Machaca',
  'Ticona Chino', 'Vargas Mamani', 'Choquehuanca Laura', 'Suxo Larico', 'Mayta Coronel'
];

const NOMBRES_M = [
  'Mateo Sebastián', 'Jhoel Carlos', 'Bryan Kevin', 'Rodrigo Gabriel', 'Diego Andrés',
  'Cristian David', 'Joaquín Ignacio', 'Álvaro Daniel', 'Leonardo Fabián', 'Marco Antonio',
  'Samuel Alejandro', 'Gabriel Nicolás', 'Iván Mauricio', 'Fernando José'
];

const NOMBRES_F = [
  'Erika Belén', 'Melany Ross', 'Adriana Paz', 'Nayra Lucía', 'Camila Valeria',
  'Valeria Sofía', 'Luciana Nicole', 'Martina Isabel', 'Daniela Fernanda', 'Andrea Carolina',
  'Natalia Belén', 'Micaela Rocío', 'Paola Alejandra', 'Carla Jimena'
];

const TUTORES_NOMBRES = [
  'Gonzalo Aruquipa', 'Patricia Mendoza', 'Mario Flores', 'Elena Loza', 'Rosario Quispe',
  'Fernando Ramos', 'Sonia Ticona', 'David Bautista', 'Ana Mamani', 'Rubén Condori',
  'Beatriz Choque', 'Humberto Apaza', 'Virginia Tarqui', 'Néstor Villca'
];

function buildInitialEstudiantes() {
  /* =========================================================================
     GUÍA RÁPIDA PARA MODIFICAR ESTUDIANTES EN CÓDIGO (EXPOSICIÓN EN VIVO):
     1. AGREGAR ESTUDIANTE: Copia un bloque {...} dentro de `destacados4A` con un `id` y `rude` nuevos.
     2. PONER EN CUADRO DE HONOR (DESTACADOS): Sube su `perfilBase` a 96, 98, 99 o 100.
     3. SACAR DE DESTACADOS O BORRAR:
        - Para borrarlo del todo: elimina o comenta su bloque `{ ... }`.
        - Para mandarlo a Baja Lógica: cambia `eliminadoLogico: true`.
        - Para que siga activo pero ya NO salga en Honor: baja su `perfilBase` a 75.
     4. PASAR UN ALUMNO EN RIESGO (ej. Huanca Apaza o Quispe Ramos) A DESTACADO:
        - Solo cambia su `perfilBase: 46` (o `48`) por `perfilBase: 99` o `100` y guarda (Ctrl+S).
     ========================================================================= */
  const destacados4A = [
    {
      id: 'EST-4A-01',
      rude: '807301662026041',
      ci: '10928374-LP',
      apellidos: 'Alarcón Quispe',
      nombres: 'Jhoel Carlos',
      cursoId: '4A',
      fechaNacimiento: '2010-04-15',
      genero: 'M',
      tutorNombre: 'Rubén Alarcón',
      tutorParentesco: 'Padre',
      tutorTelefono: '71528394',
      estado: 'Efectivo',
      perfilBase: 91
    },
    {
      id: 'EST-4A-02',
      rude: '807301662026042',
      ci: '11827364-LP',
      apellidos: 'Condori Mamani',
      nombres: 'Erika Belén',
      cursoId: '4A',
      fechaNacimiento: '2010-08-22',
      genero: 'F',
      tutorNombre: 'Rosario Mamani',
      tutorParentesco: 'Madre',
      tutorTelefono: '72039485',
      estado: 'Efectivo',
      perfilBase: 97
    },
    {
      id: 'EST-4A-03',
      rude: '807301662026043',
      ci: '12837465-LP',
      apellidos: 'Flores Choque',
      nombres: 'Bryan Kevin',
      cursoId: '4A',
      fechaNacimiento: '2010-02-11',
      genero: 'M',
      tutorNombre: 'Mario Flores',
      tutorParentesco: 'Padre',
      tutorTelefono: '73456789',
      estado: 'Efectivo',
      perfilBase: 73
    },
    {
      id: 'EST-4A-04',
      rude: '807301662026044',
      ci: '11928340-LP',
      apellidos: 'Gutiérrez Tarqui',
      nombres: 'Melany Ross',
      cursoId: '4A',
      fechaNacimiento: '2010-06-19',
      genero: 'F',
      tutorNombre: 'Virginia Tarqui',
      tutorParentesco: 'Madre',
      tutorTelefono: '74519283',
      estado: 'Efectivo',
      perfilBase: 86
    },
    {
      id: 'EST-4A-05',
      rude: '807301662026045',
      ci: '10748392-LP',
      apellidos: 'Huanca Apaza',
      nombres: 'Rodrigo Gabriel',
      cursoId: '4A',
      fechaNacimiento: '2010-11-30',
      genero: 'M',
      tutorNombre: 'Humberto Huanca',
      tutorParentesco: 'Padre',
      tutorTelefono: '75678901',
      estado: 'Efectivo',
      perfilBase: 46 // Caso alerta temprana (40-50)
    },
    {
      id: 'EST-4A-06',
      rude: '807301662026046',
      ci: '13948576-LP',
      apellidos: 'Jamachi Mendoza',
      nombres: 'Adriana Paz',
      cursoId: '4A',
      fechaNacimiento: '2010-03-18',
      genero: 'F',
      tutorNombre: 'Patricia Mendoza',
      tutorParentesco: 'Madre',
      tutorTelefono: '72345678',
      estado: 'Efectivo',
      perfilBase: 95
    },
    {
      id: 'EST-4A-07',
      rude: '807301662026047',
      ci: '11384920-LP',
      apellidos: 'López Bautista',
      nombres: 'Diego Andrés',
      cursoId: '4A',
      fechaNacimiento: '2010-07-09',
      genero: 'M',
      tutorNombre: 'David Bautista',
      tutorParentesco: 'Tío / Apoderado',
      tutorTelefono: '76789012',
      estado: 'Efectivo',
      perfilBase: 79
    },
    {
      id: 'EST-4A-08',
      rude: '807301662026048',
      ci: '11029384-LP',
      apellidos: 'Mamani Ticona',
      nombres: 'Nayra Lucía',
      cursoId: '4A',
      fechaNacimiento: '2010-09-25',
      genero: 'F',
      tutorNombre: 'Sonia Ticona',
      tutorParentesco: 'Madre',
      tutorTelefono: '77890123',
      estado: 'Efectivo',
      perfilBase: 90
    },
    {
      id: 'EST-4A-09',
      rude: '807301662026049',
      ci: '10839201-LP',
      apellidos: 'Quispe Ramos',
      nombres: 'Cristian David',
      cursoId: '4A',
      fechaNacimiento: '2010-12-05',
      genero: 'M',
      tutorNombre: 'Fernando Quispe',
      tutorParentesco: 'Padre',
      tutorTelefono: '78901234',
      estado: 'Efectivo',
      perfilBase: 48 // Caso alerta temprana (40-50)
    },
    {
      id: 'EST-4A-10',
      rude: '807301662026050',
      ci: '11293847-LP',
      apellidos: 'Villca Chura',
      nombres: 'Camila Valeria',
      cursoId: '4A',
      fechaNacimiento: '2010-05-14',
      genero: 'F',
      tutorNombre: 'Néstor Villca',
      tutorParentesco: 'Padre',
      tutorTelefono: '79012345',
      estado: 'Efectivo',
      eliminadoLogico: false,
      deletedAt: null,
      perfilBase: 84
    },
    {
      id: 'EST-4A-11',
      rude: '807301662026051',
      ci: '11482910-LP',
      apellidos: 'Apaza',
      nombres: 'Iván Mauricio',
      cursoId: '4A',
      fechaNacimiento: '2010-01-24',
      genero: 'M',
      tutorNombre: 'Beatriz Laura',
      tutorParentesco: 'Madre',
      tutorTelefono: '71920384',
      estado: 'Baja Lógica (Traslado)',
      eliminadoLogico: true,
      deletedAt: '2026-04-18 15:20:00',
      eliminadoPor: 'Lic. Carmen Rosa Quispe Choque',
      perfilBase: 71
    },
    {
      id: 'EST-4A-12',
      rude: '807301662026052',
      ci: '13763111-LP',
      apellidos: 'Colque Paucara',
      nombres: 'Klever Calet',
      cursoId: '4A',
      fechaNacimiento: '2006-11-22',
      genero: 'M',
      tutorNombre: 'Beatriz Laura',
      tutorParentesco: 'Tío / Apoderado',
      tutorTelefono: '70000000',
      estado: 'Efectivo',
      eliminadoLogico: false,
      deletedAt: null,
      perfilBase: 20
    }
  ];

  const list = [...destacados4A];
  let seq = 101;

  INITIAL_CURSOS.forEach((curso, cIdx) => {
    if (curso.id === '4A') return;
    const birthYear = 2014 - curso.grado; // 1ro->2013 .. 6to->2008
    // 6 alumnos representativos por cada uno de los otros 17 paralelos
    const perfiles = [90, 84, 76, 68, 59, cIdx % 2 === 0 ? 46 : 72];
    for (let i = 0; i < 6; i++) {
      const seedIdx = (cIdx * 7 + i * 3) % APELLIDOS_BASE.length;
      const isFem = (cIdx + i) % 2 === 0;
      const nombresArr = isFem ? NOMBRES_F : NOMBRES_M;
      const nombre = nombresArr[(cIdx * 5 + i) % nombresArr.length];
      const apellidos = APELLIDOS_BASE[seedIdx];
      const month = String(((cIdx + i * 2) % 12) + 1).padStart(2, '0');
      const day = String(((cIdx * 3 + i * 5) % 27) + 1).padStart(2, '0');
      seq += 1;

      list.push({
        id: `EST-${curso.id}-0${i + 1}`,
        rude: `807301662026${seq}`,
        ci: `${11500000 + seq * 37}-LP`,
        apellidos,
        nombres: nombre,
        cursoId: curso.id,
        fechaNacimiento: `${birthYear}-${month}-${day}`,
        genero: isFem ? 'F' : 'M',
        tutorNombre: TUTORES_NOMBRES[(cIdx + i) % TUTORES_NOMBRES.length],
        tutorParentesco: i % 2 === 0 ? 'Madre' : 'Padre',
        tutorTelefono: `7${1200000 + seq * 41}`,
        estado: 'Efectivo',
        perfilBase: perfiles[i]
      });
    }
  });

  return list;
}

export const INITIAL_ESTUDIANTES = buildInitialEstudiantes();

// Generación determinista de calificaciones trimestrales (T1, T2, T3) para todas las materias
function decomposeScore(targetScore) {
  const clamped = Math.max(24, Math.min(100, Math.round(targetScore)));
  const saber = Math.min(35, Math.max(5, Math.round(clamped * 0.35)));
  const hacer = Math.min(35, Math.max(5, Math.round(clamped * 0.35)));
  const serDecidir = Math.min(20, Math.max(4, Math.round(clamped * 0.20)));
  const auto = Math.min(10, Math.max(2, clamped - (saber + hacer + serDecidir)));
  const notaFinal = saber + hacer + serDecidir + auto;
  return {
    saber,
    hacer,
    serDecidir,
    auto,
    notaFinal,
    estado: notaFinal >= 51 ? 'Aprobado' : 'Reprobado'
  };
}

function buildInitialCalificaciones() {
  const map = {};
  const periodos = ['T1', 'T2', 'T3'];

  INITIAL_ESTUDIANTES.forEach((est, eIdx) => {
    const base = Number(est.perfilBase ?? 76);
    INITIAL_MATERIAS.forEach((mat, mIdx) => {
      periodos.forEach((per, pIdx) => {
        let target;

        if (base >= 93) {
          // Estudiante Destacado / Cuadro de Honor: promedio fiel a `perfilBase` y 0 reprobadas
          const microDelta = ((mIdx + pIdx) % 3) - 1; // -1, 0 o +1
          target = Math.min(100, Math.max(90, base + microDelta));
        } else if (base <= 50) {
          // Estudiante en Alerta de Riesgo (< 51 pts): reprueba Matemática, Física y Química para aparecer en Alertas
          if (mat.id === 'MAT-07') target = per === 'T1' ? base - 1 : per === 'T2' ? base + 1 : 53;
          else if (mat.id === 'MAT-10') target = per === 'T1' ? base - 3 : per === 'T2' ? base : 52;
          else if (mat.id === 'MAT-11') target = per === 'T1' ? base - 5 : per === 'T2' ? base - 2 : 51;
          else target = 58 + ((mIdx * 3) % 14);
        } else {
          // Estudiante Regular Aprobado (51 a 92 pts): aprueba todas las materias alrededor de su `perfilBase`
          const deltaMat = ((eIdx * 3 + mIdx * 5) % 7) - 3; // -3..+3
          const deltaPer = pIdx === 0 ? 0 : pIdx === 1 ? 1 : 2;
          target = Math.min(92, Math.max(52, base + deltaMat + deltaPer));
        }

        const dims = decomposeScore(target);
        const key = `${est.id}__${mat.id}__${per}`;
        map[key] = {
          id: `CAL-${key}`,
          estudianteId: est.id,
          cursoId: est.cursoId,
          materiaId: mat.id,
          periodo: per,
          ...dims
        };
      });
    });
  });

  return map;
}

export const INITIAL_CALIFICACIONES_MAP = buildInitialCalificaciones();

// Cuentas institucionales para demostración de los 5 Roles RBAC
export const ROLE_PROFILES = [
  {
    rol: 'DIRECTOR',
    etiquetaRol: 'Dirección General',
    usuario: 'direccion@lamercedb.edu.bo',
    ci: '3481920-LP',
    nombre: 'Lic. Nelson Boris Monzón',
    detalle: 'Cierre/reapertura trimestral, dirección dinámica, métricas globales y auditoría',
    permisosResumen: 'Acceso Total + Cierre Trimestral + Auditoría'
  },
  {
    rol: 'SECRETARIA',
    etiquetaRol: 'Secretaría Académica',
    usuario: 'secretaria@lamercedb.edu.bo',
    ci: '4910284-LP',
    nombre: 'Lic. Carmen Rosa Quispe Choque',
    detalle: 'Filiación RUDE en los 18 paralelos (1°–6° A/B/C) y emisión de libretas oficiales',
    permisosResumen: 'Padrón RUDE + Centralizador + Libretas'
  },
  {
    rol: 'DOCENTE',
    etiquetaRol: 'Plantel Docente',
    usuario: 'p.vargas@lamercedb.edu.bo',
    ci: '6048123-LP',
    docenteId: 'DOC-001',
    nombre: 'Prof. Patricia Roxana Vargas Choque',
    detalle: 'Cuaderno pedagógico restringido a Matemática y Física en paralelos asignados',
    permisosResumen: 'Cuaderno Pedagógico (Solo Carga Horaria)'
  },
  {
    rol: 'ASESOR',
    etiquetaRol: 'Asesor de Curso (Tutor)',
    usuario: 'j.paredes@lamercedb.edu.bo',
    ci: '4390124-LP',
    docenteId: 'DOC-002',
    nombre: 'Prof. Javier Gonzalo Paredes Mamani',
    detalle: 'Asesor de 4° Sec. A y 5° Sec. B — lectura transversal de las 14 asignaturas',
    permisosResumen: 'Sábana 14 Materias (Tutoría) + Sus Materias'
  },
  {
    rol: 'ESTUDIANTE',
    etiquetaRol: 'Portal Estudiantil',
    estudianteId: 'EST-4A-02',
    rude: '807301662026042',
    fechaNacimiento: '2010-08-22',
    nombre: 'Condori Mamani Erika Belén',
    detalle: 'Consulta individual aislada (Anti-IDOR) exclusiva de trimestres cerrados/publicados',
    permisosResumen: 'Mi Boletín (Solo Lectura Propia y Publicada)'
  }
];

export const INITIAL_AUDITORIA = [
  {
    id: 'AUD-2026-004',
    fecha: '2026-05-15 18:15:22',
    usuario: 'Lic. Nelson Boris Monzón',
    rol: 'DIRECTOR',
    ip: '192.168.10.14',
    accion: 'CIERRE_TRIMESTRE',
    entidad: 'CierreTrimestre (T1)',
    detalle: 'Cierre oficial y publicación de notas del 1er Trimestre para los 18 paralelos.',
    valorAnterior: '{"periodo":"T1","cerrado":false,"publicado":false}',
    valorNuevo: '{"periodo":"T1","cerrado":true,"publicado":true}'
  },
  {
    id: 'AUD-2026-003',
    fecha: '2026-05-14 16:42:09',
    usuario: 'Prof. Patricia Roxana Vargas Choque',
    rol: 'DOCENTE',
    ip: '192.168.10.31',
    accion: 'ACTUALIZAR_CALIFICACION',
    entidad: 'CalificacionTrimestral (4A • MAT-GEN • T1)',
    detalle: 'Rectificación de nota de Condori Mamani Erika Belén antes de cierre T1.',
    valorAnterior: '{"saber":34,"hacer":34,"serDecidir":19,"auto":9,"notaFinal":96}',
    valorNuevo: '{"saber":35,"hacer":34,"serDecidir":20,"auto":10,"notaFinal":99}'
  },
  {
    id: 'AUD-2026-002',
    fecha: '2026-03-10 14:20:45',
    usuario: 'Lic. Nelson Boris Monzón',
    rol: 'DIRECTOR',
    ip: '192.168.10.14',
    accion: 'ASIGNACION_ASESORIA',
    entidad: 'AsesoriaCurso (4° de Secundaria A)',
    detalle: 'Designación de co-asesoría de paralelo (2 tutores habilitados).',
    valorAnterior: '{"curso":"4A","asesores":["DOC-002"]}',
    valorNuevo: '{"curso":"4A","asesores":["DOC-002","DOC-003"]}'
  },
  {
    id: 'AUD-2026-001',
    fecha: '2026-02-03 13:55:10',
    usuario: 'Lic. Carmen Rosa Quispe Choque',
    rol: 'SECRETARIA',
    ip: '192.168.10.18',
    accion: 'ALTA_ESTUDIANTE_RUDE',
    entidad: 'Estudiante (RUDE 807301662026042)',
    detalle: 'Filiación regular en 4° de Secundaria A — Turno Tarde.',
    valorAnterior: 'null',
    valorNuevo: '{"rude":"807301662026042","curso":"4A","estado":"Efectivo"}'
  }
];

export const INITIAL_ACCESS_LOGS = [
  {
    id: 'ACC-2026-004',
    usuario: 'Lic. Nelson Boris Monzón (direccion@lamercedb.edu.bo)',
    rol: 'DIRECTOR',
    ip: '192.168.10.14',
    evento: 'INGRESO',
    browser: 'Chrome 131.0 / Windows 11',
    fechaHora: '2026-11-24 14:05:12'
  },
  {
    id: 'ACC-2026-003',
    usuario: 'Prof. Javier Gonzalo Paredes Mamani (j.paredes@lamercedb.edu.bo)',
    rol: 'ASESOR',
    ip: '192.168.10.27',
    evento: 'SALIDA',
    browser: 'Edge 131.0 / Windows 10',
    fechaHora: '2026-11-24 13:52:40'
  },
  {
    id: 'ACC-2026-002',
    usuario: 'Prof. Javier Gonzalo Paredes Mamani (j.paredes@lamercedb.edu.bo)',
    rol: 'ASESOR',
    ip: '192.168.10.27',
    evento: 'INGRESO',
    browser: 'Edge 131.0 / Windows 10',
    fechaHora: '2026-11-24 13:10:08'
  },
  {
    id: 'ACC-2026-001',
    usuario: 'Condori Mamani Erika Belén (RUDE 807301662026042)',
    rol: 'ESTUDIANTE',
    ip: '181.115.142.88',
    evento: 'INGRESO',
    browser: 'Chrome Mobile / Android 14',
    fechaHora: '2026-11-23 19:24:33'
  }
];
