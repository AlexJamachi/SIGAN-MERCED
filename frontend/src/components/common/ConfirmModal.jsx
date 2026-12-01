import React from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Acción',
  message = '¿Estás seguro de continuar?',
  detail = '',
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger' // 'danger' | 'warning' | 'primary'
}) {
  if (!isOpen) return null;

  const isDanger = variant === 'danger';
  const isWarning = variant === 'warning';

  const Icon = isDanger ? AlertTriangle : isWarning ? ShieldAlert : CheckCircle2;
  const accentColor = isDanger
    ? 'var(--rose-400)'
    : isWarning
    ? 'var(--amber-400)'
    : 'var(--teal-400)';
  const boxBg = isDanger
    ? 'rgba(244, 63, 94, 0.1)'
    : isWarning
    ? 'rgba(245, 158, 11, 0.1)'
    : 'rgba(16, 185, 129, 0.1)';
  const boxBorder = isDanger
    ? 'var(--rose-600)'
    : isWarning
    ? 'var(--amber-600)'
    : 'var(--teal-600)';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="520px"
      title={title}
      subtitle="Confirmación requerida — SIGAN-MERCED"
      footer={(
        <>
          <button type="button" className="btn-stealth btn-ghost btn-sm" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn-stealth btn-sm ${variant === 'primary' ? 'btn-teal' : 'btn-primary'}`}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      )}
    >
      <div
        style={{
          background: boxBg,
          border: `1.5px solid ${boxBorder}`,
          borderRadius: '10px',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px'
        }}
      >
        <Icon size={22} color={accentColor} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <p style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-heading)', lineHeight: 1.45 }}>
            {message}
          </p>
          {detail && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              {detail}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
