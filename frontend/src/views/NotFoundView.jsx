import React from 'react';
import { ShieldAlert, Home, ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function NotFoundView({ fallbackPath = '/' }) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <section className="showcase-section animate-fade-in">
      <div className="card-stealth card-featured not-found-card">
        <div className="crosshair-tl">+</div>
        <div className="crosshair-tr">+</div>
        <div className="crosshair-bl">+</div>
        <div className="crosshair-br">+</div>

        <img
          src="/logo-merced.jpg"
          alt="Escudo U.E. La Merced Secundaria"
          style={{
            width: '68px',
            height: '80px',
            objectFit: 'contain',
            background: '#ffffff',
            padding: '3px',
            borderRadius: '8px',
            border: '2px solid var(--wine-500)'
          }}
        />

        <span className="stealth-badge badge-rose">
          <ShieldAlert size={13} /> ERROR HTTP 404 — RUTA NO ENCONTRADA
        </span>

        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(3.2rem, 8vw, 5rem)',
            fontWeight: 800,
            lineHeight: 1,
            color: 'var(--wine-400)',
            letterSpacing: '-0.04em'
          }}
        >
          404
        </div>

        <h2 style={{ fontSize: '1.35rem', color: 'var(--text-heading)' }}>
          La ruta solicitada no existe en SIGAN-MERCED
        </h2>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '460px' }}>
          No se encontró ningún módulo académico asociado a la dirección{' '}
          <code style={{ color: 'var(--wine-300)' }}>{location.pathname}</code> dentro de la Unidad Educativa &ldquo;La Merced B&rdquo;.
        </p>

        <div className="showcase-row" style={{ justifyContent: 'center', marginTop: '6px' }}>
          <button
            type="button"
            className="btn-stealth btn-outline btn-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={14} /> Volver Atrás
          </button>
          <button
            type="button"
            className="btn-stealth btn-primary btn-sm"
            onClick={() => navigate(fallbackPath)}
          >
            <Home size={14} /> Ir al Inicio del Sistema
          </button>
        </div>
      </div>
    </section>
  );
}
