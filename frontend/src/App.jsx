import React, { useState, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom';
import ParticleBackground from './components/common/ParticleBackground';
import StealthNav, { getDefaultPathForRole } from './components/layout/StealthNav';
import LoginModal from './components/common/LoginModal';
import ConfirmModal from './components/common/ConfirmModal';
import AgentePedagogicoWidget from './components/common/AgentePedagogicoWidget';
import HeroSection from './views/HeroSection';
import InstitucionMallaView from './views/InstitucionMallaView';
import EstudiantesView from './views/EstudiantesView';
import DocentesView from './views/DocentesView';
import CalificacionesMatrixView from './views/CalificacionesMatrixView';
import AsesorCursoView from './views/AsesorCursoView';
import DashboardMetricsView from './views/DashboardMetricsView';
import BoletinImprimibleView from './views/BoletinImprimibleView';
import PortalEstudianteView from './views/PortalEstudianteView';
import AuditoriaView from './views/AuditoriaView';
import NotFoundView from './views/NotFoundView';
import {
  initializeSiganStorage,
  resetAllDemoData,
  getInstitucion,
  saveInstitucion,
  getCierresTrimestre,
  setEstadoCierreTrimestre,
  getMaterias,
  getActiveSession,
  logoutActiveSession,
  getMetricasInstitucionales
} from './services/storageService';
import { checkBackendHealth } from './services/apiClient';

initializeSiganStorage();

const THEME_KEY = 'sigan_merced_theme';

function RoleRoute({ session, allowedRoles, children }) {
  if (!session) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(session.rol)) {
    return <Navigate to={getDefaultPathForRole(session.rol)} replace />;
  }
  return children;
}

function BoletinRouteWrapper({ targetEstId, session, onShowToast }) {
  const { estudianteId } = useParams();
  return (
    <BoletinImprimibleView
      targetEstId={estudianteId || targetEstId}
      session={session}
      onShowToast={onShowToast}
    />
  );
}

export default function App() {
  const navigate = useNavigate();
  const [refreshTick, setRefreshTick] = useState(0);
  const [session, setSession] = useState(() => getActiveSession());
  const [institucion, setInstitucion] = useState(() => getInstitucion());
  const [cierresTrimestre, setCierresTrimestre] = useState(() => getCierresTrimestre());
  const [materias, setMaterias] = useState(() => getMaterias());

  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark');
  const [backendOnline, setBackendOnline] = useState(false);

  const [activeTrimestre, setActiveTrimestre] = useState('T2');
  const [targetBoletinEstId, setTargetBoletinEstId] = useState('EST-4A-02');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [aiAgentOpen, setAiAgentOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    checkBackendHealth().then((online) => setBackendOnline(online));
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const refreshAllState = () => {
    setInstitucion(getInstitucion());
    setCierresTrimestre(getCierresTrimestre());
    setMaterias(getMaterias());
    setSession(getActiveSession());
    setRefreshTick((t) => t + 1);
  };

  const metrics = useMemo(
    () => getMetricasInstitucionales(activeTrimestre, 'Todos'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeTrimestre, refreshTick]
  );

  const handleSessionChange = (newSession) => {
    setSession(newSession);
    if (!newSession) return;
    navigate(getDefaultPathForRole(newSession.rol));
    showToast(`Ingreso registrado: ${newSession.rol} — ${newSession.nombre}`);
  };

  const executeLogout = () => {
    const prevName = session?.nombre;
    logoutActiveSession();
    setSession(null);
    setAiAgentOpen(false);
    navigate('/login');
    showToast(`Salida registrada en Log de Accesos (${prevName || 'Sesión finalizada'}).`);
  };

  const handleUpdateInstitucion = (newInfo) => {
    const updated = saveInstitucion(newInfo, session);
    setInstitucion(updated);
    setSession(getActiveSession());
    setRefreshTick((t) => t + 1);
    showToast(`Datos institucionales actualizados (Dirección: ${updated.directorActual}).`);
  };

  const handleToggleCierre = (periodo, cerrar) => {
    const updated = setEstadoCierreTrimestre(periodo, cerrar, session);
    setCierresTrimestre(updated);
    setRefreshTick((t) => t + 1);
    showToast(
      cerrar
        ? `${periodo} CERRADO: edición docente bloqueada y publicado en Portal Estudiantil.`
        : `${periodo} REABIERTO excepcionalmente por Dirección.`
    );
  };

  const handleOpenBoletin = (estId) => {
    setTargetBoletinEstId(estId);
    navigate(`/libreta/${estId}`);
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    refreshAllState();
    setActiveTrimestre('T2');
    navigate('/');
    showToast('Datos de demostración restaurados.');
  };

  return (
    <>
      <ParticleBackground />

      {!session ? (
        <Routes>
          <Route
            path="/login"
            element={(
              <LoginModal
                isOpen={true}
                isStandaloneScreen={true}
                institucion={institucion}
                onSessionChange={handleSessionChange}
                onResetDemo={handleResetDemo}
                theme={theme}
                onToggleTheme={toggleTheme}
                onShowToast={showToast}
              />
            )}
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFoundView fallbackPath="/login" />} />
        </Routes>
      ) : (
        <>
          <StealthNav
            activeTrimestre={activeTrimestre}
            setActiveTrimestre={setActiveTrimestre}
            cierresTrimestre={cierresTrimestre}
            session={session}
            theme={theme}
            onToggleTheme={toggleTheme}
            backendOnline={backendOnline}
            onOpenLoginModal={() => setLoginModalOpen(true)}
            onLogout={() => setConfirmLogoutOpen(true)}
            onToggleAiAgent={() => setAiAgentOpen((v) => !v)}
          />

          <main className="showcase-container">
            <Routes>
              <Route path="/login" element={<Navigate to={getDefaultPathForRole(session.rol)} replace />} />

              <Route
                path="/"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR', 'SECRETARIA', 'DOCENTE', 'ASESOR']}>
                    <>
                      <HeroSection
                        institucion={institucion}
                        metrics={metrics}
                        session={session}
                        cierresTrimestre={cierresTrimestre}
                        onNavigate={(path) => navigate(path)}
                        onOpenLoginModal={() => setLoginModalOpen(true)}
                        onOpenAiAgent={() => setAiAgentOpen(true)}
                        onShowToast={showToast}
                      />

                      {session.rol === 'DOCENTE' && (
                        <CalificacionesMatrixView
                          activeTrimestre={activeTrimestre}
                          setActiveTrimestre={setActiveTrimestre}
                          cierresTrimestre={cierresTrimestre}
                          session={session}
                          onToggleCierre={handleToggleCierre}
                          onNavigateToBoletin={handleOpenBoletin}
                          onRefreshData={refreshAllState}
                          onShowToast={showToast}
                        />
                      )}

                      {session.rol === 'ASESOR' && (
                        <AsesorCursoView
                          activeTrimestre={activeTrimestre}
                          setActiveTrimestre={setActiveTrimestre}
                          session={session}
                          onNavigateToBoletin={handleOpenBoletin}
                          onShowToast={showToast}
                        />
                      )}

                      {(session.rol === 'DIRECTOR' || session.rol === 'SECRETARIA') && (
                        <DashboardMetricsView
                          activeTrimestre={activeTrimestre}
                          onNavigateToBoletin={handleOpenBoletin}
                          onShowToast={showToast}
                        />
                      )}
                    </>
                  </RoleRoute>
                )}
              />

              <Route
                path="/institucion"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR']}>
                    <InstitucionMallaView
                      institucion={institucion}
                      cierresTrimestre={cierresTrimestre}
                      materias={materias}
                      session={session}
                      onUpdateInstitucion={handleUpdateInstitucion}
                      onToggleCierre={handleToggleCierre}
                      onRefreshData={refreshAllState}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/estudiantes"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR', 'SECRETARIA']}>
                    <EstudiantesView
                      session={session}
                      onNavigateToBoletin={handleOpenBoletin}
                      onRefreshData={refreshAllState}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/docentes"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR']}>
                    <DocentesView
                      session={session}
                      onRefreshData={refreshAllState}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/cuaderno"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR', 'DOCENTE', 'ASESOR']}>
                    <CalificacionesMatrixView
                      activeTrimestre={activeTrimestre}
                      setActiveTrimestre={setActiveTrimestre}
                      cierresTrimestre={cierresTrimestre}
                      session={session}
                      onToggleCierre={handleToggleCierre}
                      onNavigateToBoletin={handleOpenBoletin}
                      onRefreshData={refreshAllState}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/asesoria"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR', 'ASESOR']}>
                    <AsesorCursoView
                      activeTrimestre={activeTrimestre}
                      setActiveTrimestre={setActiveTrimestre}
                      session={session}
                      onNavigateToBoletin={handleOpenBoletin}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/estadisticas"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR', 'SECRETARIA']}>
                    <DashboardMetricsView
                      activeTrimestre={activeTrimestre}
                      onNavigateToBoletin={handleOpenBoletin}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/libreta/:estudianteId?"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR', 'SECRETARIA', 'ASESOR']}>
                    <BoletinRouteWrapper
                      targetEstId={targetBoletinEstId}
                      session={session}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/mi-boletin"
                element={(
                  <RoleRoute session={session} allowedRoles={['ESTUDIANTE']}>
                    <PortalEstudianteView
                      session={session}
                      onOpenLoginModal={() => setLoginModalOpen(true)}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route
                path="/auditoria"
                element={(
                  <RoleRoute session={session} allowedRoles={['DIRECTOR']}>
                    <AuditoriaView
                      session={session}
                      onShowToast={showToast}
                    />
                  </RoleRoute>
                )}
              />

              <Route path="*" element={<NotFoundView fallbackPath={getDefaultPathForRole(session.rol)} />} />
            </Routes>
          </main>

          <AgentePedagogicoWidget
            isOpen={aiAgentOpen}
            onToggle={() => setAiAgentOpen((v) => !v)}
            session={session}
            activeTrimestre={activeTrimestre}
          />

          <LoginModal
            isOpen={loginModalOpen}
            onClose={() => setLoginModalOpen(false)}
            currentSession={session}
            institucion={institucion}
            onSessionChange={handleSessionChange}
            onResetDemo={handleResetDemo}
            theme={theme}
            onToggleTheme={toggleTheme}
            onShowToast={showToast}
          />

          <ConfirmModal
            isOpen={confirmLogoutOpen}
            onClose={() => setConfirmLogoutOpen(false)}
            variant="warning"
            title="Cerrar Sesión Institucional"
            message={`¿Deseas cerrar la sesión activa de ${session?.nombre} (${session?.rol})?`}
            detail="Se registrará automáticamente el evento SALIDA con IP, navegador y hora exacta en el Log de Accesos."
            confirmLabel="Sí, Cerrar Sesión"
            onConfirm={executeLogout}
          />
        </>
      )}

      {toastMessage && (
        <div className="shortcut-toast" style={{ left: '24px', right: 'auto' }}>
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
}
