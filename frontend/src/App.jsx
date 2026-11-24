import React, { useState } from 'react';
import ParticleBackground from './components/common/ParticleBackground';
import StealthNav from './components/layout/StealthNav';
import HeroSection from './views/HeroSection';
import ConfigCapacidadesView from './views/ConfigCapacidadesView';
import CalificacionesMatrixView from './views/CalificacionesMatrixView';
import DashboardMetricsView from './views/DashboardMetricsView';
import BoletinImprimibleView from './views/BoletinImprimibleView';

export default function App() {
  const [currentView, setCurrentView] = useState('hero');
  const [activeTrimestre, setActiveTrimestre] = useState('T1');
  const [targetBoletinEstId, setTargetBoletinEstId] = useState('EST-002');
  const [toastMessage, setToastMessage] = useState(null);

  // Configuración de capacidades base del colegio
  const [configColegio, setConfigColegio] = useState({
    nombreColegio: 'Unidad Educativa San Andrés',
    gestion: 2026,
    cantMateriasPrimaria: 10,
    cantMateriasSecundaria: 14,
    cantAlumnosPorAula: 30,
    paralelosPorCurso: 2,
    cantDocentes: 24,
    cargaHorariaPromedio: 96,
    areasSeleccionadas: [
      'Matemáticas', 'Lenguaje y Comunicación', 'Ciencias Naturales (Física/Química/Biología)',
      'Ciencias Sociales e Historia', 'Artes Plásticas y Visuales', 'Educación Musical',
      'Educación Física y Deportes', 'Técnica Tecnológica y Computación', 'Valores y Espiritualidad'
    ]
  });

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const handleSaveConfig = (newConfig) => {
    setConfigColegio(newConfig);
    showToast('¡Capacidades del colegio actualizadas!');
  };

  // Cálculo de métricas
  const totalCursos = 12 * configColegio.paralelosPorCurso;
  const totalEstudiantes = totalCursos * configColegio.cantAlumnosPorAula;
  const totalMaterias = configColegio.cantMateriasPrimaria + configColegio.cantMateriasSecundaria;

  const metrics = {
    totalEstudiantes,
    totalDocentes: configColegio.cantDocentes,
    totalMaterias,
    tasaAprobacion: 89.2
  };

  return (
    <>
      {/* Fondo de Partículas */}
      <ParticleBackground />

      {/* Barra de Navegación Fija (Sin logo y sin ::vino) */}
      <StealthNav
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeTrimestre={activeTrimestre}
        setActiveTrimestre={setActiveTrimestre}
        colegioInfo={configColegio}
      />

      {/* Contenedor Principal Showcase */}
      <div className="showcase-container">
        {/* 1. SECCIÓN HERO (Centrado, sin figura 3D, sin texto SISTEMA INTEGRAL NEOBRUTAL) */}
        {currentView === 'hero' && (
          <>
            <HeroSection
              colegioInfo={configColegio}
              metrics={metrics}
              onNavigate={setCurrentView}
              onShowToast={showToast}
            />

            {/* Vista Rápida del Configurador en la Home */}
            <ConfigCapacidadesView
              configData={configColegio}
              onSaveConfig={handleSaveConfig}
              onShowToast={showToast}
            />

            {/* Vista Rápida de Métricas en la Home */}
            <DashboardMetricsView
              metrics={metrics}
              colegioInfo={configColegio}
              activeTrimestre={activeTrimestre}
            />
          </>
        )}

        {/* 2. CONFIGURADOR BASE (Materias, Estudiantes, Docentes) */}
        {currentView === 'config' && (
          <ConfigCapacidadesView
            configData={configColegio}
            onSaveConfig={handleSaveConfig}
            onShowToast={showToast}
          />
        )}

        {/* 3. MATRIZ DE CALIFICACIONES TRIMESTRALES (Primaria y Secundaria) */}
        {currentView === 'matriz' && (
          <CalificacionesMatrixView
            activeTrimestre={activeTrimestre}
            setActiveTrimestre={setActiveTrimestre}
            onNavigateToBoletin={(id) => {
              setTargetBoletinEstId(id);
              setCurrentView('boletin');
            }}
            onShowToast={showToast}
          />
        )}

        {/* 4. MÉTRICAS INSTITUCIONALES & CUADRO DE HONOR */}
        {currentView === 'metricas' && (
          <DashboardMetricsView
            metrics={metrics}
            colegioInfo={configColegio}
            activeTrimestre={activeTrimestre}
          />
        )}

        {/* 5. LIBRETA ESCOLAR OFICIAL / BOLETÍN IMPRIMIBLE */}
        {currentView === 'boletin' && (
          <BoletinImprimibleView
            targetEstId={targetBoletinEstId}
            colegioInfo={configColegio}
            onShowToast={showToast}
          />
        )}
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div className="shortcut-toast">
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
