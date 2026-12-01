import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Clock,
  LogIn,
  LogOut,
  KeyRound,
  AlertTriangle,
  Trash2,
  RotateCcw
} from 'lucide-react';
import {
  getAuditoriaLogs,
  getAccessLogs,
  getUsuariosSistema,
  toggleSoftDeleteUsuario
} from '../services/storageService';
import PaginationControls from '../components/common/PaginationControls';
import ConfirmModal from '../components/common/ConfirmModal';

export default function AuditoriaView({ session, onShowToast }) {
  const [activeTab, setActiveTab] = useState('accesos');
  const [filterText, setFilterText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [confirmUserTarget, setConfirmUserTarget] = useState(null);
  const [, setRefresh] = useState(0);

  const accessLogs = getAccessLogs();
  const auditLogs = getAuditoriaLogs();
  const usuarios = getUsuariosSistema({ incluirEliminados: true });

  const filteredAccess = accessLogs.filter((l) =>
    `${l.usuario} ${l.evento} ${l.ip} ${l.browser} ${l.fechaHora}`.toLowerCase().includes(filterText.toLowerCase())
  );

  const filteredAudit = auditLogs.filter((l) =>
    `${l.accion} ${l.usuario} ${l.entidad} ${l.detalle}`.toLowerCase().includes(filterText.toLowerCase())
  );

  const activeTotal =
    activeTab === 'accesos'
      ? filteredAccess.length
      : activeTab === 'usuarios'
      ? usuarios.length
      : filteredAudit.length;

  const totalPages = Math.max(1, Math.ceil(activeTotal / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * pageSize;
  const end = safePage * pageSize;

  const pagedAccess = filteredAccess.slice(start, end);
  const pagedUsers = usuarios.slice(start, end);
  const pagedAudit = filteredAudit.slice(start, end);

  const executeToggleUser = () => {
    if (!confirmUserTarget) return;
    const u = confirmUserTarget;
    const eliminar = !u.eliminadoLogico;
    toggleSoftDeleteUsuario(u.id, eliminar, session);
    setRefresh(r => r + 1);
    setConfirmUserTarget(null);
    if (onShowToast) {
      onShowToast(
        eliminar
          ? `Cuenta ${u.correo} dada de baja lógica (Soft Delete).`
          : `Cuenta ${u.correo} restaurada exitosamente.`
      );
    }
  };

  return (
    <section id="auditoria" className="showcase-section animate-fade-in">
      <div className="showcase-section-header">
        <div>
          <h2><ShieldCheck size={26} color="var(--wine-400)" /> Seguridad, Log de Accesos, Usuarios Bcrypt & Auditoría</h2>
          <p>
            Registro cronológico paginado de <strong>ingresos y salidas</strong> (usuario, IP, evento, navegador y fecha/hora),
            cuentas encriptadas con <strong>Bcrypt</strong> y bitácora transaccional.
          </p>
        </div>

        <div className="stealth-tabs">
          <button
            type="button"
            className={`stealth-tab-btn ${activeTab === 'accesos' ? 'is-active' : ''}`}
            onClick={() => { setActiveTab('accesos'); setCurrentPage(1); }}
          >
            <LogIn size={14} /> Log de Accesos ({accessLogs.length})
          </button>
          <button
            type="button"
            className={`stealth-tab-btn ${activeTab === 'usuarios' ? 'is-active' : ''}`}
            onClick={() => { setActiveTab('usuarios'); setCurrentPage(1); }}
          >
            <KeyRound size={14} /> Usuarios & Hashes ({usuarios.length})
          </button>
          <button
            type="button"
            className={`stealth-tab-btn ${activeTab === 'bitacora' ? 'is-active' : ''}`}
            onClick={() => { setActiveTab('bitacora'); setCurrentPage(1); }}
          >
            <ShieldCheck size={14} /> Auditoría Notas ({auditLogs.length})
          </button>
        </div>
      </div>

      {activeTab !== 'usuarios' && (
        <div className="card-stealth" style={{ padding: '14px 20px' }}>
          <div style={{ position: 'relative', maxWidth: '460px' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="stealth-input"
              style={{ paddingLeft: '36px' }}
              placeholder="Filtrar por usuario, evento (INGRESO/SALIDA), navegador o IP..."
              value={filterText}
              onChange={(e) => {
                setFilterText(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      )}

      {activeTab === 'accesos' && (
        <div className="table-responsive">
          <table className="stealth-table">
            <thead>
              <tr>
                <th>USUARIO DEL SISTEMA</th>
                <th style={{ textAlign: 'center' }}>DIRECCIÓN IP</th>
                <th style={{ textAlign: 'center' }}>EVENTO</th>
                <th>NAVEGADOR / DISPOSITIVO (BROWSER)</th>
                <th>FECHA Y HORA EXACTA</th>
              </tr>
            </thead>
            <tbody>
              {pagedAccess.map((acc) => {
                const isIngreso = acc.evento === 'INGRESO';
                const isSalida = acc.evento === 'SALIDA';
                const badgeClass = isIngreso ? 'badge-teal' : isSalida ? 'badge-wine' : 'badge-rose';

                return (
                  <tr key={acc.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{acc.usuario}</div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        ROL: {acc.rol}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', color: 'var(--wine-300)', fontSize: '0.82rem' }}>
                      {acc.ip}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`stealth-badge ${badgeClass}`} style={{ fontSize: '0.67rem' }}>
                        {isIngreso && <LogIn size={11} />}
                        {isSalida && <LogOut size={11} />}
                        {!isIngreso && !isSalida && <AlertTriangle size={11} />}
                        {acc.evento}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-body)' }}>
                      {acc.browser}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', whiteSpace: 'nowrap', color: 'var(--teal-300)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={12} color="var(--wine-400)" /> {acc.fechaHora}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'usuarios' && (
        <div className="table-responsive">
          <table className="stealth-table">
            <thead>
              <tr>
                <th>NOMBRE / CORREO</th>
                <th>CI / ROL</th>
                <th style={{ textAlign: 'center' }}>FORTALEZA</th>
                <th>HASH ENCRIPTADO (BCRYPT SALTED)</th>
                <th style={{ textAlign: 'center' }}>ESTADO LÓGICO</th>
                <th style={{ textAlign: 'center' }}>ACCIÓN</th>
              </tr>
            </thead>
            <tbody>
              {pagedUsers.map((u) => (
                <tr key={u.id} style={{ opacity: u.eliminadoLogico ? 0.65 : 1 }}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{u.nombre}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--wine-300)' }}>{u.correo}</div>
                  </td>
                  <td>
                    <span className="stealth-badge badge-wine" style={{ marginRight: '6px' }}>{u.rol}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)' }}>{u.ci}</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`stealth-badge ${u.fortalezaClave === 'Fuerte' ? 'badge-teal' : 'badge-amber'}`}>
                      {u.fortalezaClave}
                    </span>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--teal-300)', maxWidth: '300px', wordBreak: 'break-all' }}>
                    {u.passwordHash}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {u.eliminadoLogico ? (
                      <span className="stealth-badge badge-rose">BAJA LÓGICA</span>
                    ) : (
                      <span className="stealth-badge badge-teal">ACTIVO</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {u.correo !== 'direccion@lamercedb.edu.bo' && (
                      <button
                        type="button"
                        className={`btn-stealth btn-sm ${u.eliminadoLogico ? 'btn-teal' : 'btn-ghost'}`}
                        style={{ padding: '4px 9px', fontSize: '0.7rem' }}
                        onClick={() => setConfirmUserTarget(u)}
                      >
                        {u.eliminadoLogico ? (
                          <><RotateCcw size={12} /> Restaurar</>
                        ) : (
                          <><Trash2 size={12} /> Baja Lógica</>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'bitacora' && (
        <div className="table-responsive">
          <table className="stealth-table">
            <thead>
              <tr>
                <th>FECHA Y HORA</th>
                <th>USUARIO / ROL</th>
                <th>ACCIÓN</th>
                <th>ENTIDAD Y DETALLE</th>
                <th>CAMBIO (ANTES &rarr; DESPUÉS)</th>
              </tr>
            </thead>
            <tbody>
              {pagedAudit.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                    {item.fecha}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-heading)', fontSize: '0.84rem' }}>{item.usuario}</div>
                    <span className="stealth-badge badge-wine" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>{item.rol}</span>
                  </td>
                  <td>
                    <span className="stealth-badge badge-amber" style={{ fontSize: '0.65rem' }}>{item.accion}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--wine-200)', fontSize: '0.82rem' }}>{item.entidad}</div>
                    <div style={{ fontSize: '0.77rem', color: 'var(--text-body)' }}>{item.detalle}</div>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.69rem', maxWidth: '280px' }}>
                    <div style={{ color: 'var(--rose-300)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.valorAnterior}>
                      - {item.valorAnterior}
                    </div>
                    <div style={{ color: 'var(--teal-300)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.valorNuevo}>
                      + {item.valorNuevo}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <PaginationControls
        totalItems={activeTotal}
        currentPage={safePage}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
        itemLabel="registros"
      />

      <ConfirmModal
        isOpen={Boolean(confirmUserTarget)}
        onClose={() => setConfirmUserTarget(null)}
        onConfirm={executeToggleUser}
        variant={confirmUserTarget?.eliminadoLogico ? 'primary' : 'danger'}
        title={confirmUserTarget?.eliminadoLogico ? 'Restaurar Cuenta de Usuario' : 'Baja Lógica de Usuario'}
        message={
          confirmUserTarget?.eliminadoLogico
            ? `¿Restaurar el acceso de ${confirmUserTarget?.nombre} (${confirmUserTarget?.correo})?`
            : `¿Desactivar lógicamente la cuenta de ${confirmUserTarget?.nombre} (${confirmUserTarget?.correo})?`
        }
        detail="La cuenta conservará su hash Bcrypt y su historial en bitácora sin borrado físico."
        confirmLabel={confirmUserTarget?.eliminadoLogico ? 'Sí, Restaurar Cuenta' : 'Sí, Aplicar Baja Lógica'}
      />
    </section>
  );
}
