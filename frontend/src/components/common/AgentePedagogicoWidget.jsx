import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  getMetricasInstitucionales,
  getSabanaAsesorCurso,
  getBoletinEstudiante,
  getCierresTrimestre,
  getAccessLogs,
  getInstitucion
} from '../../services/storageService';
import { apiRequest, getStoredJwt } from '../../services/apiClient';

function generarRespuestaAgente(preguntaRaw, session, activeTrimestre) {
  const q = (preguntaRaw || '').toLowerCase();
  const inst = getInstitucion();
  const cierres = getCierresTrimestre();

  // Consulta sobre la ubicación exacta / dirección del colegio (disponible para todos los roles)
  if (q.includes('ubicac') || q.includes('direcc') || q.includes('donde queda') || q.includes('dónde queda') || q.includes('coordenad') || q.includes('mapa')) {
    return `📍 Ubicación Oficial de la ${inst.nombre} (RUE ${inst.codigoRue} • Edificio SIE ${inst.codigoEdificioEscolar || '80730052'}):\n` +
      `• Dirección exacta: ${inst.direccion}.\n` +
      `• Jurisdicción: ${inst.zona || 'Zona Villa La Merced'}, Macrodistrito ${inst.macrodistrito || 'Periférica'} — Dirección Distrital ${inst.distritoEducativo || 'La Paz - 3'}, La Paz, Bolivia.\n` +
      `• Coordenadas GPS: ${inst.latitud}, ${inst.longitud} (${inst.coordenadasDMS}).`;
  }

  // Protección estricta Anti-IDOR cuando el usuario es ESTUDIANTE
  if (session?.rol === 'ESTUDIANTE') {
    const bol = getBoletinEstudiante(session.estudianteId, { soloPublicados: true });
    if (!bol) return 'No se encontró tu ficha estudiantil activa.';

    if (q.includes('otro') || q.includes('compañero') || q.includes('ranking') || q.includes('4a')) {
      if (q.includes('otro') || q.includes('compañero')) {
        return `🔒 Por política de aislamiento Anti-IDOR de SIGAN-MERCED, como estudiante solo puedo analizar tu propio boletín (RUDE ${bol.estudiante.rude}).`;
      }
    }

    const publicadas = bol.materias.filter(m => m.promedioAnual !== null);
    const bajas = publicadas.filter(m => m.promedioAnual < 65);
    const mejores = [...publicadas].sort((a, b) => b.promedioAnual - a.promedioAnual).slice(0, 3);

    if (q.includes('aprobar') || q.includes('necesito') || q.includes('proyecc')) {
      return `📊 Proyección personal para ${bol.estudiante.nombres} (${bol.curso?.nombre}):\n` +
        `• Promedio publicado actual: ${bol.promedioGeneral} pts.\n` +
        `• Para asegurar aprobación anual (>= 51 pts por materia), debes acumular al menos 153 puntos sumando T1 + T2 + T3 en cada asignatura.\n` +
        (bajas.length > 0
          ? `• Prioriza estudio en: ${bajas.map(b => `${b.nombre} (${b.promedioAnual} pts)`).join(', ')}.`
          : '• ¡Vas con excelente margen en las 14 asignaturas humanísticas publicadas!');
    }

    return `🎓 Diagnóstico personal (${bol.estudiante.apellidos}, ${bol.estudiante.nombres}):\n` +
      `• Curso: ${bol.curso?.nombre} • Promedio publicado: ${bol.promedioGeneral} pts.\n` +
      `• Tus fortalezas destacadas: ${mejores.map(m => `${m.codigo} (${m.promedioAnual} pts)`).join(', ')}.\n` +
      `• Estado de trimestres: T1 ${cierres.T1.publicado ? 'Publicado' : 'En carga'}, T2 ${cierres.T2.publicado ? 'Publicado' : 'En carga'}, T3 ${cierres.T3.publicado ? 'Publicado' : 'En carga'}.`;
  }

  // Modo Personal Institucional (DIRECTOR, ASESOR, DOCENTE, SECRETARIA)
  const metrics = getMetricasInstitucionales(activeTrimestre, 'Todos');

  // Detectar si pregunta por un paralelo específico (ej. 4A, 3B, 6C)
  const matchCurso = q.match(/\b([1-6][abc])\b/i);
  if (matchCurso) {
    const cId = matchCurso[1].toUpperCase();
    const sab = getSabanaAsesorCurso(cId, activeTrimestre);
    const top = sab.filas.find(f => f.puesto === 1);
    const observados = sab.filas.filter(f => f.reprobadasCount > 0);

    return `📋 Diagnóstico del paralelo ${sab.curso.nombre} (${activeTrimestre}):\n` +
      `• Asesores asignados: ${sab.asesores.map(a => `Prof. ${a.nombres} ${a.apellidos}`).join(' y ')}.\n` +
      `• Promedio general del curso: ${sab.promedioCurso} pts (${sab.filas.length} estudiantes activos).\n` +
      `• Mejor promedio: ${top ? `${top.estudiante.apellidos}, ${top.estudiante.nombres} (${top.promedio} pts)` : 'S/D'}.\n` +
      `• Alumnos con materias < 51 pts: ${observados.length > 0 ? observados.map(o => `${o.estudiante.apellidos} (${o.reprobadasCount} obs.)`).join(', ') : 'Ninguno'}.`;
  }

  // Consulta de riesgo académico temprano (40-50 pts)
  if (q.includes('riesgo') || q.includes('alerta') || q.includes('reprob') || q.includes('refuerzo')) {
    const topAlertas = metrics.todasAlertasRiesgo.slice(0, 5);
    if (topAlertas.length === 0) {
      return `✅ En el periodo ${activeTrimestre} no se registran calificaciones menores a 51 puntos.`;
    }
    return `⚠️ Detección de Riesgo Académico en ${activeTrimestre} (${metrics.totalAlertasCount} registros < 51 pts; ${metrics.riesgoTempranoCount} en franja temprana 40–50 pts):\n` +
      topAlertas.map(a => `• ${a.nombre} [${a.cursoId}] — ${a.materiaNombre}: ${a.nota} pts (${a.dimensionBaja}).`).join('\n') +
      `\n\n💡 Recomendación IA: Convocar a los asesores de paralelo para aplicar nivelación práctica en la dimensión con menor puntaje antes del cierre trimestral.`;
  }

  // Consulta de Cuadro de Honor / Mejores promedios
  if (q.includes('honor') || q.includes('mejor') || q.includes('excelencia') || q.includes('top')) {
    const top5 = metrics.cuadroHonor.slice(0, 5);
    return `🏅 Cuadro de Honor Institucional (${activeTrimestre} — ${inst.nombreCorto}):\n` +
      top5.map(e => `• Puesto #${e.puesto}: ${e.apellidos}, ${e.nombres} (${e.cursoId}) — ${e.promedio} pts.`).join('\n') +
      `\n• Tasa global de aprobación institucional: ${metrics.tasaAprobacion}%.`;
  }

  // Consulta de seguridad / logs de acceso / cierres
  if (q.includes('seguridad') || q.includes('acceso') || q.includes('log') || q.includes('cierre')) {
    const acc = getAccessLogs().slice(0, 3);
    const cerrados = ['T1', 'T2', 'T3'].filter(t => cierres[t]?.cerrado);
    return `🛡️ Estado de Seguridad y Control Trimestral:\n` +
      `• Dirección activa: ${inst.directorActual}.\n` +
      `• Trimestres cerrados/publicados: ${cerrados.length ? cerrados.join(', ') : 'Ninguno'}.\n` +
      `• Últimos eventos en Log de Acceso:\n` +
      acc.map(a => `  - [${a.evento}] ${a.usuario} desde ${a.ip} (${a.browser}) a las ${a.fechaHora}.`).join('\n');
  }

  // Resumen ejecutivo por grados (default / diagnóstico general)
  const mejorGrado = [...metrics.rendimientoPorGrado].sort((a, b) => b.promedio - a.promedio)[0];
  const menorGrado = [...metrics.rendimientoPorGrado].sort((a, b) => a.promedio - b.promedio)[0];

  return `🤖 Resumen Ejecutivo MERCED-IA (${inst.nombre} • ${activeTrimestre}):\n` +
    `• Padrón activo: ${metrics.totalEstudiantes} alumnos en ${metrics.totalParalelos} paralelos (1°A–6°C) + ${metrics.eliminadosCount} en baja lógica.\n` +
    `• Promedio institucional: ${metrics.promedioInstitucional} pts | Aprobación: ${metrics.tasaAprobacion}%.\n` +
    `• Grado con mayor promedio: ${mejorGrado?.grado} (${mejorGrado?.promedio} pts).\n` +
    `• Grado que requiere mayor acompañamiento: ${menorGrado?.grado} (${menorGrado?.promedio} pts).\n` +
    `Puedes preguntarme por cualquier paralelo (ej. "Analiza 4A"), "estudiantes en riesgo", "cuadro de honor" o "logs de acceso".`;
}

export default function AgentePedagogicoWidget({
  isOpen,
  onToggle,
  session,
  activeTrimestre
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [engineBadge, setEngineBadge] = useState(() => (getStoredJwt() ? 'Gemini IA' : 'Modo Local'));
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: '¡Hola! Soy MERCED-IA, el Agente Inteligente Pedagógico de la U.E. "La Merced B". Analizo en tiempo real las calificaciones, alertas tempranas (40–50 pts), rendimiento por paralelo (1°A–6°C) y seguridad del sistema. ¿Qué deseas consultar?'
    }
  ]);

  const endRef = useRef(null);

  useEffect(() => {
    if (isOpen && endRef.current) {
      endRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  const promptsSugeridos =
    session?.rol === 'ESTUDIANTE'
      ? [
          'Mi diagnóstico académico',
          '¿Cuánto necesito para aprobar?'
        ]
      : [
          '¿Qué alumnos están en riesgo (40-50)?',
          'Analiza el paralelo 4A',
          'Resumen ejecutivo por grados',
          'Cuadro de honor actual'
        ];

  const enviarConsulta = async (texto) => {
    const clean = (texto || '').trim();
    if (!clean || loading) return;
    setInput('');
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: clean }
    ]);
    setLoading(true);

    try {
      const token = getStoredJwt();
      if (token) {
        const res = await apiRequest('/agente-ia/consultar', {
          method: 'POST',
          timeoutMs: 20000,
          body: JSON.stringify({ pregunta: clean, periodo: activeTrimestre })
        });
        if (res.ok && res.data?.respuesta) {
          const badge =
            res.data.motor === 'GEMINI'
              ? `Gemini • ${res.data.modelo}`
              : 'Motor Local';
          setEngineBadge(res.data.motor === 'GEMINI' ? 'Gemini IA' : 'Motor Local');
          setMessages((prev) => [
            ...prev,
            { id: `a-${Date.now() + 1}`, role: 'assistant', text: res.data.respuesta, badge }
          ]);
          return;
        }
      }

      const fallback = generarRespuestaAgente(clean, session, activeTrimestre);
      const badge = token ? 'Respaldo Local' : 'Modo Local (inicia sesión para Gemini IA)';
      setEngineBadge('Modo Local');
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now() + 1}`, role: 'assistant', text: fallback, badge }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Botón Flotante del Agente Inteligente */}
      <button
        type="button"
        className="ai-fab-btn no-print"
        onClick={onToggle}
        title="Asistente Pedagógico Inteligente MERCED-IA"
      >
        <Bot size={18} />
        <span>{isOpen ? 'Cerrar Agente IA' : 'Agente MERCED-IA'}</span>
      </button>

      {/* Panel Conversacional del Agente */}
      {isOpen && (
        <aside className="ai-drawer no-print" aria-label="Agente Inteligente Pedagógico">
          <div style={{
            padding: '12px 16px',
            background: 'var(--bg-canvas)',
            borderBottom: '2px solid var(--wine-850)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={16} color="var(--teal-400)" />
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-heading)' }}>
                  Agente MERCED-IA
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--teal-300)', fontFamily: 'var(--font-mono)' }}>
                  Analítica Pedagógica • {engineBadge} • Rol {session?.rol}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                type="button"
                className="btn-stealth btn-ghost btn-icon btn-sm"
                style={{ width: '28px', height: '28px' }}
                onClick={() => setMessages(messages.slice(0, 1))}
                title="Limpiar conversación"
              >
                <Trash2 size={13} />
              </button>
              <button
                type="button"
                className="btn-stealth btn-ghost btn-icon btn-sm"
                style={{ width: '28px', height: '28px' }}
                onClick={onToggle}
                title="Cerrar"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Historial de Mensajes */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
          }}>
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '90%',
                  background: m.role === 'user' ? 'var(--wine-600)' : 'var(--bg-nested)',
                  border: m.role === 'user' ? '1px solid var(--wine-400)' : '1px solid var(--wine-850)',
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '0.8rem',
                  lineHeight: 1.5,
                  color: m.role === 'user' ? '#fff' : 'var(--text-body)',
                  whiteSpace: 'pre-line'
                }}
              >
                <div>{m.text}</div>
                {m.badge && (
                  <div style={{
                    marginTop: '6px',
                    fontSize: '0.65rem',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--teal-300)',
                    opacity: 0.9
                  }}>
                    ⚡ {m.badge}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  maxWidth: '90%',
                  background: 'var(--bg-nested)',
                  border: '1px solid var(--wine-850)',
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '0.78rem',
                  color: 'var(--teal-300)',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                MERCED-IA está consultando...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Chips de Consultas Inteligentes */}
          <div style={{
            padding: '8px 12px',
            borderTop: '1px solid var(--wine-900)',
            display: 'flex',
            gap: '6px',
            overflowX: 'auto'
          }}>
            {promptsSugeridos.map((p) => (
              <button
                key={p}
                type="button"
                className="btn-stealth btn-ghost btn-sm"
                style={{ padding: '3px 8px', fontSize: '0.67rem', flexShrink: 0 }}
                disabled={loading}
                onClick={() => enviarConsulta(p)}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Entrada de Consulta */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarConsulta(input);
            }}
            style={{
              padding: '10px 12px',
              background: 'var(--bg-canvas)',
              borderTop: '1px solid var(--wine-850)',
              display: 'flex',
              gap: '8px'
            }}
          >
            <input
              type="text"
              className="stealth-input"
              style={{ padding: '8px 10px', fontSize: '0.8rem' }}
              placeholder="Pregunta ej: ¿Quiénes están en riesgo? o Redacta una citación..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="btn-stealth btn-teal btn-icon"
              style={{ width: '38px', height: '38px' }}
              disabled={loading}
            >
              <Send size={15} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
