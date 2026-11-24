import React, { useState } from 'react';
import { 
  Sliders, 
  Table2, 
  BarChart3, 
  FileText, 
  Sparkles,
  Menu,
  X
} from 'lucide-react';

export default function StealthNav({
  currentView,
  setCurrentView,
  activeTrimestre,
  setActiveTrimestre,
  colegioInfo
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'hero', label: 'Inicio', icon: Sparkles },
    { id: 'config', label: 'Configurador Base', icon: Sliders },
    { id: 'matriz', label: 'Matriz de Notas', icon: Table2 },
    { id: 'metricas', label: 'Métricas & KPIs', icon: BarChart3 },
    { id: 'boletin', label: 'Libreta Escolar', icon: FileText },
  ];

  const handleNavClick = (id) => {
    setCurrentView(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="stealth-nav">
        {/* Brand: Sin logo y sin ::vino */}
        <div className="nav-brand" onClick={() => handleNavClick('hero')} style={{ cursor: 'pointer' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.02em', color: 'var(--text-heading)' }}>
            SIGEN-EDU
          </span>
        </div>

        {/* Center Links */}
        <ul className="nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <li key={item.id}>
                <button
                  className={`nav-link-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <Icon size={15} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right Actions */}
        <div className="nav-actions">
          {/* Trimestre Selector */}
          <div className="nav-trimester-toggle" title="Periodo Académico Activo">
            {['T1', 'T2', 'T3'].map((t) => (
              <button
                key={t}
                className={`nav-trimester-btn ${activeTrimestre === t ? 'is-active' : ''}`}
                onClick={() => setActiveTrimestre(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <span className="stealth-badge badge-wine hide-mobile">
            PRIMARIA & SECUNDARIA
          </span>

          <button
            className="nav-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Alternar menú móvil"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="nav-mobile-menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                className={`nav-link-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                style={{ width: '100%', justifyContent: 'flex-start', padding: '10px 14px' }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
