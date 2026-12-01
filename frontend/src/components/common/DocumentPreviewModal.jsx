import React, { useState, useEffect } from 'react';
import { Download, ExternalLink, Copy, Check, FileSpreadsheet, FileText } from 'lucide-react';
import Modal from './Modal';

export default function DocumentPreviewModal({
  previewData,
  onClose,
  onShowToast
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (previewData?.mode === 'pdf' && previewData?.blobUrl) {
        URL.revokeObjectURL(previewData.blobUrl);
      }
    };
  }, [previewData]);

  if (!previewData) return null;

  const isPdf = previewData.mode === 'pdf';
  const isCsv = previewData.mode === 'csv';

  const handleCopyCsv = async () => {
    try {
      await navigator.clipboard.writeText(previewData.csvText || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      if (onShowToast) onShowToast('Contenido CSV copiado al portapapeles.');
    } catch {
      if (onShowToast) onShowToast('No se pudo copiar al portapapeles.');
    }
  };

  return (
    <Modal
      isOpen={Boolean(previewData)}
      onClose={onClose}
      maxWidth="960px"
      title={previewData.title || 'Vista Previa del Documento'}
      subtitle={`Archivo: ${previewData.filename || 'reporte'}`}
      footer={(
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {isPdf && previewData.blobUrl && (
              <a
                href={previewData.blobUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-stealth btn-outline btn-sm"
              >
                <ExternalLink size={14} /> Abrir en Pestaña / Imprimir
              </a>
            )}
            {isCsv && (
              <button type="button" className="btn-stealth btn-outline btn-sm" onClick={handleCopyCsv}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copiado' : 'Copiar CSV'}
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={onClose}>
              Cerrar
            </button>
            <button
              type="button"
              className="btn-stealth btn-teal btn-sm"
              onClick={() => {
                (previewData.onDownload || previewData.download)?.();
                if (onShowToast) onShowToast(`Archivo descargado: ${previewData.filename}`);
              }}
            >
              <Download size={14} /> Descargar {isPdf ? 'PDF' : 'CSV'}
            </button>
          </div>
        </div>
      )}
    >
      {isPdf && previewData.blobUrl && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <FileText size={15} color="var(--wine-400)" />
            <span>Previsualización real del documento PDF generado antes de su descarga o impresión oficial.</span>
          </div>
          <div className="preview-iframe-wrap">
            <iframe
              src={previewData.blobUrl}
              title={previewData.title || 'Vista Previa PDF'}
              style={{ width: '100%', height: '100%', border: 0 }}
            />
          </div>
        </div>
      )}

      {isCsv && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <FileSpreadsheet size={15} color="var(--teal-400)" />
              Vista previa tabular previa a la exportación CSV
            </span>
            <span className="stealth-badge badge-teal">
              {(previewData.rows || []).length} FILAS • {(previewData.headers || []).length} COLUMNAS
            </span>
          </div>

          <div className="table-responsive" style={{ maxHeight: '420px' }}>
            <table className="stealth-table" style={{ fontSize: '0.78rem' }}>
              <thead>
                <tr>
                  {(previewData.headers || []).map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(previewData.rows || []).slice(0, 60).map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} style={{ fontFamily: typeof cell === 'number' ? 'var(--font-mono)' : undefined }}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Modal>
  );
}
