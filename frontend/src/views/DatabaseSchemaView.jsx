import React, { useState, useEffect } from 'react';
import { Database, Download, Upload, RefreshCw, Copy, Check, Code, Layers, FileJson, Server } from 'lucide-react';
import { exportDatabaseJSON, importDatabaseJSON, resetToSeedData, generateSQLDDL } from '../services/storageService';

export default function DatabaseSchemaView({ onRefreshAll }) {
  const [activeTab, setActiveTab] = useState('sql'); // sql | json | mongodb
  const [jsonText, setJsonText] = useState('');
  const [copied, setCopied] = useState(false);
  const [importMessage, setImportMessage] = useState(null);

  useEffect(() => {
    setJsonText(exportDatabaseJSON());
  }, []);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(jsonText);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `sigen_edu_backup_db_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      const res = importDatabaseJSON(content);
      if (res.success) {
        setImportMessage({ type: 'success', text: '¡Base de datos importada y restaurada exitosamente!' });
        setJsonText(content);
        if (onRefreshAll) onRefreshAll();
      } else {
        setImportMessage({ type: 'error', text: 'Error al importar: ' + res.error });
      }
      setTimeout(() => setImportMessage(null), 4000);
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm('¿Confirmas restablecer todos los datos a la configuración y registros semilla originales?')) {
      resetToSeedData();
      setJsonText(exportDatabaseJSON());
      if (onRefreshAll) onRefreshAll();
      setImportMessage({ type: 'success', text: 'Datos de fábrica restablecidos correctamente.' });
      setTimeout(() => setImportMessage(null), 3000);
    }
  };

  const sqlDDL = generateSQLDDL();

  const mongoSchema = `// ==========================================================
// SIGEN-EDU: ESQUEMAS MONGOOSE / MONGODB PARA BACKEND (NODE.JS)
// ==========================================================

const mongoose = require('mongoose');

// 1. Esquema de Colegio
const ColegioSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  codigoSie: { type: String, required: true, unique: true },
  gestion: { type: Number, default: 2026 },
  sistemaEvaluacion: { type: String, default: 'Trimestral' },
  notaMinimaAprobacion: { type: Number, default: 51 }
});

// 2. Esquema de Materia
const MateriaSchema = new mongoose.Schema({
  codigo: { type: String, required: true, unique: true },
  nombre: { type: String, required: true },
  nivel: { type: String, enum: ['Primaria', 'Secundaria'], required: true },
  area: { type: String, required: true },
  horasSemanales: { type: Number, default: 4 }
});

// 3. Esquema de Calificación Trimestral
const CalificacionSchema = new mongoose.Schema({
  estudianteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Estudiante', required: true },
  materiaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Materia', required: true },
  cursoId: { type: String, required: true },
  periodo: { type: String, enum: ['T1', 'T2', 'T3'], required: true },
  saber: { type: Number, min: 0, max: 35, default: 0 },
  hacer: { type: Number, min: 0, max: 35, default: 0 },
  serDecidir: { type: Number, min: 0, max: 20, default: 0 },
  auto: { type: Number, min: 0, max: 10, default: 0 },
  notaFinal: { type: Number, min: 0, max: 100, required: true },
  estado: { type: String, enum: ['Aprobado', 'Reprobado'], required: true }
}, { timestamps: true });

CalificacionSchema.index({ estudianteId: 1, materiaId: 1, periodo: 1 }, { unique: true });
`;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Cabecera */}
      <div className="card-cyber card-wine-featured" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="badge badge-wine">ARQUITECTURA DE DATOS</span>
              <span className="badge badge-teal">BACKEND & DATABASE READY</span>
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-heading)' }}>
              Esquemas de Base de Datos y Exportación
            </h2>
            <p style={{ color: 'var(--wine-200)', fontSize: '0.88rem' }}>
              Modelos normalizados para conectar directamente con PostgreSQL, MySQL o MongoDB en el backend posterior.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handleDownloadJSON} className="btn btn-primary">
              <Download size={16} />
              <span>Exportar JSON Completo</span>
            </button>
            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={16} />
              <span>Importar Backup</span>
              <input type="file" accept=".json" onChange={handleFileImport} style={{ display: 'none' }} />
            </label>
            <button onClick={handleReset} className="btn btn-ghost" title="Restablecer Datos Semilla">
              <RefreshCw size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Banner de Estado de Importación */}
      {importMessage && (
        <div style={{
          backgroundColor: importMessage.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(225, 29, 72, 0.15)',
          border: `2px solid ${importMessage.type === 'success' ? 'var(--teal-500)' : 'var(--rose-500)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '12px 16px',
          color: importMessage.type === 'success' ? 'var(--teal-300)' : 'var(--rose-300)',
          fontWeight: 700,
          fontFamily: 'var(--font-tech)'
        }}>
          {importMessage.text}
        </div>
      )}

      {/* Selector de Pestañas de Arquitectura */}
      <div className="tabs-bar">
        <button
          onClick={() => setActiveTab('sql')}
          className={`tab-btn ${activeTab === 'sql' ? 'is-active' : ''}`}
        >
          <Database size={16} />
          <span>Esquema SQL DDL (PostgreSQL / MySQL)</span>
        </button>

        <button
          onClick={() => setActiveTab('json')}
          className={`tab-btn ${activeTab === 'json' ? 'is-active' : ''}`}
        >
          <FileJson size={16} />
          <span>Dataset JSON Vivo (API Ready)</span>
        </button>

        <button
          onClick={() => setActiveTab('mongodb')}
          className={`tab-btn ${activeTab === 'mongodb' ? 'is-active' : ''}`}
        >
          <Server size={16} />
          <span>Esquema NoSQL (MongoDB / Mongoose)</span>
        </button>
      </div>

      {/* Contenido de la Pestaña Activa */}
      <div className="card-cyber" style={{ background: 'var(--bg-nested)', padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code size={16} style={{ color: 'var(--wine-400)' }} />
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.85rem', color: 'var(--text-heading)', fontWeight: 700 }}>
              {activeTab === 'sql' ? 'PostgreSQL DDL Scripts' : activeTab === 'json' ? 'Payload JSON Completo' : 'Modelos Mongoose'}
            </span>
          </div>

          <button
            onClick={() => handleCopy(activeTab === 'sql' ? sqlDDL : activeTab === 'json' ? jsonText : mongoSchema)}
            className="btn btn-secondary btn-sm"
          >
            {copied ? <Check size={14} style={{ color: 'var(--teal-400)' }} /> : <Copy size={14} />}
            <span>{copied ? 'Copiado al Portapapeles' : 'Copiar Código'}</span>
          </button>
        </div>

        <pre
          style={{
            backgroundColor: 'var(--bg-void)',
            padding: '16px',
            borderRadius: 'var(--radius-sm)',
            border: '1.5px solid var(--wine-900)',
            color: 'var(--wine-200)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            lineHeight: 1.45,
            overflowX: 'auto',
            maxHeight: '480px'
          }}
        >
          {activeTab === 'sql' && sqlDDL}
          {activeTab === 'json' && jsonText}
          {activeTab === 'mongodb' && mongoSchema}
        </pre>
      </div>

    </div>
  );
}
