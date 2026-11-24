import React from 'react';
import {
  LayoutDashboard,
  TableProperties,
  BookOpen,
  GraduationCap,
  Users,
  Award,
  Database,
  School,
  Sparkles
} from 'lucide-react';

export default function Sidebar({ currentView, setCurrentView, colegioInfo, totalEstudiantes }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard General', icon: LayoutDashboard },
    { id: 'calificaciones', label: 'Matriz de Calificaciones', icon: TableProperties, badge: 'Trimestral' },
    { id: 'materias', label: 'Materias y Asignaturas', icon: BookOpen },
    { id: 'docentes', label: 'Plantel Docente', icon: GraduationCap },
    { id: 'estudiantes', label: 'Padrón Estudiantil', icon: Users, badge: totalEstudiantes },
    { id: 'boletines', label: 'Boletines y Libretas', icon: Award },
    { id: 'database', label: 'Base de Datos & Backend', icon: Database, badge: 'SQL/JSON' }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-brand-logo">
          <School size={22} />
        </div>
        <div className="sidebar-brand-text">
          <h1>SIGEN-EDU</h1>
          <span>Gestor Escolar • Vino</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Módulos Académicos</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`nav-item ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} className="nav-icon" />
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'var(--font-tech)', fontSize: '0.72rem', color: 'var(--wine-300)', fontWeight: 700 }}>
              {colegioInfo?.nombre?.split(' ')[0] || 'COLEGIO'}
            </span>
            <span className="badge badge-wine" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
              SIE {colegioInfo?.codigoSie || '40730018'}
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Gestión {colegioInfo?.gestion || 2026} • {colegioInfo?.sistemaEvaluacion || 'Trimestral'}
          </div>
        </div>
      </div>
    </aside>
  );
}
