import React from 'react';
import { Search, Calendar, ShieldCheck, Download, RefreshCw } from 'lucide-react';

export default function TopNav({
  colegioInfo,
  activeTrimestre,
  setActiveTrimestre,
  onExportJSON,
  onResetData,
  searchTerm,
  setSearchTerm
}) {
  return (
    <header className="top-nav">
      <div className="top-nav-left">
        <div className="academic-badge">
          <div className="dot"></div>
          <span>{colegioInfo?.nombre || 'Colegio Nacional'}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Trimestre:
          </span>
          {['T1', 'T2', 'T3'].map(t => (
            <button
              key={t}
              onClick={() => setActiveTrimestre(t)}
              className={`badge ${activeTrimestre === t ? 'badge-wine' : 'badge-outline'}`}
              style={{
                cursor: 'pointer',
                fontSize: '0.75rem',
                padding: '4px 10px',
                border: activeTrimestre === t ? '1.5px solid var(--wine-500)' : '1px solid var(--wine-900)'
              }}
            >
              {t === 'T1' ? '1er Trim' : t === 'T2' ? '2do Trim' : '3er Trim'}
            </button>
          ))}
        </div>
      </div>

      <div className="top-nav-right">
        {setSearchTerm !== undefined && (
          <div style={{ position: 'relative', width: '220px' }}>
            <Search
              size={15}
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }}
            />
            <input
              type="text"
              placeholder="Buscar estudiante, materia..."
              value={searchTerm || ''}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '32px', height: '36px', fontSize: '0.85rem' }}
            />
          </div>
        )}

        <button
          onClick={onExportJSON}
          className="btn btn-secondary btn-sm"
          title="Exportar Base de Datos en JSON para Backend"
        >
          <Download size={14} />
          <span>Exportar BD</span>
        </button>

        <button
          onClick={onResetData}
          className="btn btn-ghost btn-sm btn-icon"
          title="Restablecer Datos Iniciales Demo"
        >
          <RefreshCw size={15} />
        </button>
      </div>
    </header>
  );
}
