import React, { useState } from 'react';
import { 
  Database, 
  Server, 
  Code2, 
  Copy, 
  Download, 
  Check, 
  FileCode, 
  Terminal,
  ExternalLink,
  Layers
} from 'lucide-react';

export default function BackendDatabaseView({
  configData,
  onShowToast
}) {
  const [activeTab, setActiveTab] = useState('sql'); // 'sql' | 'mongodb' | 'api' | 'json'
  const [copied, setCopied] = useState(false);

  const dbEngine = configData?.dbEngine || 'postgresql';
  const dbName = configData?.dbName || 'sigen_colegio_db';

  const sqlDDLCode = `-- ====================================================================
-- SIGEN-EDU: SISTEMA DE GESTIÓN ACADÉMICA Y CONTROL DE CALIFICACIONES
-- Motor Destino: PostgreSQL 15+ / MySQL 8.0+
-- Generado Automáticamente para la Gestión Escolar 2026
-- ====================================================================

-- 1. Tabla de Institución / Colegio
CREATE TABLE IF NOT EXISTS colegios (
    id SERIAL PRIMARY KEY,
    codigo_sie VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    nivel_academico VARCHAR(50) DEFAULT 'PRIMARIA Y SECUNDARIA',
    gestion INTEGER NOT NULL DEFAULT 2026,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Cursos y Grados (1° a 6° Primaria / 1° a 6° Secundaria)
CREATE TABLE IF NOT EXISTS cursos (
    id SERIAL PRIMARY KEY,
    colegio_id INTEGER REFERENCES colegios(id) ON DELETE CASCADE,
    nivel VARCHAR(20) NOT NULL CHECK (nivel IN ('PRIMARIA', 'SECUNDARIA')),
    grado INTEGER NOT NULL CHECK (grado BETWEEN 1 AND 6),
    paralelo VARCHAR(5) NOT NULL DEFAULT 'A',
    tutor_docente_id INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de Plantel Docente
CREATE TABLE IF NOT EXISTS docentes (
    id SERIAL PRIMARY KEY,
    ci VARCHAR(20) UNIQUE NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    especialidad VARCHAR(100) NOT NULL,
    correo_institucional VARCHAR(120),
    telefono VARCHAR(25),
    horas_semana INTEGER DEFAULT 96,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabla de Materias / Asignaturas
CREATE TABLE IF NOT EXISTS materias (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    nivel VARCHAR(20) NOT NULL CHECK (nivel IN ('PRIMARIA', 'SECUNDARIA')),
    area_curricular VARCHAR(80) NOT NULL,
    horas_semanales INTEGER DEFAULT 4,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabla de Padrón Estudiantil
CREATE TABLE IF NOT EXISTS estudiantes (
    id SERIAL PRIMARY KEY,
    codigo_rude VARCHAR(30) UNIQUE NOT NULL,
    ci VARCHAR(20),
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE,
    curso_id INTEGER REFERENCES cursos(id) ON DELETE RESTRICT,
    nombre_apoderado VARCHAR(150),
    contacto_apoderado VARCHAR(30),
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabla Centralizadora de Calificaciones Trimestrales (Saber, Hacer, Ser-Decidir, Auto)
CREATE TABLE IF NOT EXISTS calificaciones_trimestrales (
    id SERIAL PRIMARY KEY,
    estudiante_id INTEGER REFERENCES estudiantes(id) ON DELETE CASCADE,
    materia_id INTEGER REFERENCES materias(id) ON DELETE CASCADE,
    docente_id INTEGER REFERENCES docentes(id),
    trimestre VARCHAR(5) NOT NULL CHECK (trimestre IN ('T1', 'T2', 'T3')),
    dim_saber NUMERIC(5,2) DEFAULT 0.00 CHECK (dim_saber BETWEEN 0 AND 35),
    dim_hacer NUMERIC(5,2) DEFAULT 0.00 CHECK (dim_hacer BETWEEN 0 AND 35),
    dim_ser_decidir NUMERIC(5,2) DEFAULT 0.00 CHECK (dim_ser_decidir BETWEEN 0 AND 20),
    autoevaluacion NUMERIC(5,2) DEFAULT 0.00 CHECK (autoevaluacion BETWEEN 0 AND 10),
    nota_final_trimestre NUMERIC(5,2) GENERATED ALWAYS AS (dim_saber + dim_hacer + dim_ser_decidir + autoevaluacion) STORED,
    observacion TEXT,
    fecha_registro TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_estudiante_materia_trimestre UNIQUE (estudiante_id, materia_id, trimestre)
);

-- Índices de Rendimiento para Búsquedas Rápidas
CREATE INDEX idx_calif_estudiante ON calificaciones_trimestrales(estudiante_id);
CREATE INDEX idx_calif_materia_trimestre ON calificaciones_trimestrales(materia_id, trimestre);
CREATE INDEX idx_estudiante_rude ON estudiantes(codigo_rude);`;

  const mongooseCode = `// ====================================================================
// SIGEN-EDU: MODELOS EN MONGOOSE / MONGODB (NODE.JS + EXPRESS BACKEND)
// ====================================================================

const mongoose = require('mongoose');

// Esquema de Calificación Trimestral
const CalificacionSchema = new mongoose.Schema({
  estudianteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Estudiante', required: true },
  materiaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Materia', required: true },
  docenteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Docente' },
  trimestre: { type: String, enum: ['T1', 'T2', 'T3'], required: true },
  dimensiones: {
    saber: { type: Number, min: 0, max: 35, default: 0 },
    hacer: { type: Number, min: 0, max: 35, default: 0 },
    serDecidir: { type: Number, min: 0, max: 20, default: 0 },
    autoevaluacion: { type: Number, min: 0, max: 10, default: 0 }
  },
  notaFinal: { type: Number, min: 0, max: 100, default: 0 },
  estado: { type: String, enum: ['APROBADO', 'REPROBADO'], default: 'REPROBADO' }
}, { timestamps: true });

// Middleware para calcular nota y estado previo a guardar
CalificacionSchema.pre('save', function(next) {
  const d = this.dimensiones;
  this.notaFinal = (d.saber || 0) + (d.hacer || 0) + (d.serDecidir || 0) + (d.autoevaluacion || 0);
  this.estado = this.notaFinal >= 51 ? 'APROBADO' : 'REPROBADO';
  next();
});

module.exports = mongoose.model('Calificacion', CalificacionSchema);`;

  const apiContractCode = `// ====================================================================
// CONTRATO DE RUTAS Y ENDPOINTS PARA EL BACKEND (EXPRESS / FASTAPI)
// ====================================================================

/**
 * 1. CONFIGURACIÓN Y CAPACIDADES
 * POST /api/v1/colegio/setup           -> Inicializa parámetros y capacidades
 * GET  /api/v1/colegio/config          -> Retorna configuración actual
 *
 * 2. MATERIAS Y ASIGNATURAS
 * GET  /api/v1/materias?nivel=secundaria -> Lista materias con filtros
 * POST /api/v1/materias                 -> Registra nueva materia
 *
 * 3. PADRÓN ESTUDIANTIL
 * GET  /api/v1/estudiantes?cursoId=3-sec -> Lista estudiantes de un curso
 * GET  /api/v1/estudiantes/:id/boletin  -> Genera datos consolidados para boletín
 *
 * 4. CALIFICACIONES TRIMESTRALES
 * GET  /api/v1/calificaciones?cursoId=3-sec&materiaId=mat&trimestre=T1
 * POST /api/v1/calificaciones/bulk     -> Guarda por lotes la planilla del aula
 * PUT  /api/v1/calificaciones/:id      -> Actualiza calificación individual
 */`;

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    onShowToast('Código copiado al portapapeles.');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="database" className="showcase-section">
      <div className="showcase-section-header">
        <div>
          <h2><Database size={26} color="var(--wine-400)" /> Arquitectura de Base de Datos & Preparación Backend</h2>
          <p>
            Esquemas relacionales (DDL SQL) y no relacionales (Mongoose) listos para copiar, importar o migrar cuando
            implementemos la base de datos y el backend.
          </p>
        </div>

        {/* Pestañas del Código */}
        <div className="showcase-row">
          <div className="nav-trimester-toggle">
            <button
              className={`nav-trimester-btn ${activeTab === 'sql' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('sql')}
            >
              PostgreSQL / MySQL DDL
            </button>
            <button
              className={`nav-trimester-btn ${activeTab === 'mongodb' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('mongodb')}
            >
              MongoDB Mongoose
            </button>
            <button
              className={`nav-trimester-btn ${activeTab === 'api' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('api')}
            >
              Rutas API REST
            </button>
          </div>
        </div>
      </div>

      {/* Contenedor de Código */}
      <div className="code-container">
        <div className="code-header">
          <div className="code-title">
            <FileCode size={16} />
            {activeTab === 'sql' && `Esquema Relacional DDL SQL (${dbName})`}
            {activeTab === 'mongodb' && 'Esquemas Mongoose (Node.js Express)'}
            {activeTab === 'api' && 'Especificación de Contrato API REST (JSON)'}
          </div>

          <button
            className="btn-stealth btn-outline btn-sm"
            onClick={() => handleCopy(activeTab === 'sql' ? sqlDDLCode : activeTab === 'mongodb' ? mongooseCode : apiContractCode)}
          >
            {copied ? <Check size={14} color="var(--teal-400)" /> : <Copy size={14} />}
            <span>{copied ? 'Copiado' : 'Copiar Código'}</span>
          </button>
        </div>

        <pre className="code-content">
          <code>
            {activeTab === 'sql' && sqlDDLCode}
            {activeTab === 'mongodb' && mongooseCode}
            {activeTab === 'api' && apiContractCode}
          </code>
        </pre>
      </div>

      {/* Tarjeta de integración técnica */}
      <div className="card-stealth card-featured" style={{ marginTop: '8px' }}>
        <div className="metric-header">
          <span className="metric-label" style={{ color: 'var(--teal-300)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={16} /> PASO SIGUIENTE: VINCULACIÓN CON BACKEND
          </span>
          <span className="stealth-badge badge-teal">LISTO PARA INTEGRAR</span>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-body)', lineHeight: 1.6 }}>
          Este frontend ya encapsula la lógica de cálculo trimestral (Saber 35, Hacer 35, Ser-Decidir 20, Auto 10 = 100),
          validación de rangos y estructura jerárquica de colegios, niveles (Primaria/Secundaria), materias y estudiantes.
          Cuando creemos el servidor en Node.js, Python o Go, solo conectaremos los endpoints descritos en el contrato API.
        </p>
      </div>
    </section>
  );
}
