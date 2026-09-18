import React, { useState, useEffect, useCallback } from 'react'

const API = 'http://localhost:3001/api'

const METODOS_PAGO = ['Efectivo', 'Transferencia', 'Tarjeta', 'Cheque']
const ESTADO_PAGO  = ['Pendiente', 'Parcial', 'Pagado']
const COLOR_ESTADO = {
  'Pendiente': { bg: 'rgba(248,113,113,0.12)', color: '#f87171', border: 'rgba(248,113,113,0.3)' },
  'Parcial':   { bg: 'rgba(251,191,36,0.12)',  color: '#fbbf24', border: 'rgba(251,191,36,0.3)'  },
  'Pagado':    { bg: 'rgba(52,211,153,0.12)',  color: '#34d399', border: 'rgba(52,211,153,0.3)'  }
}

// Almacenamiento local mientras no hay tabla de pagos en DB
function usePagosStorage () {
  const KEY = 'electrotaller_pagos'
  const cargar = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
  const guardar = (lista) => localStorage.setItem(KEY, JSON.stringify(lista))
  return { cargar, guardar }
}

export default function Pagos () {
  const { cargar: cargarLS, guardar } = usePagosStorage()
  const [pagos, setPagos]       = useState([])
  const [equipos, setEquipos]   = useState([])
  const [modalOpen, setModal]   = useState(false)
  const [success, setSuccess]   = useState('')
  const [filtroE, setFiltroE]   = useState('todos')

  const cargar = useCallback(() => {
    setPagos(cargarLS())
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    cargar()
    fetch(`${API}/equipment`)
      .then(r => r.json())
      .then(d => setEquipos(Array.isArray(d) ? d : []))
      .catch(() => {})
  }, [cargar])

  const pagosFiltrados = filtroE === 'todos' ? pagos : pagos.filter(p => p.estado === filtroE)

  const totalPendiente = pagos.filter(p => p.estado !== 'Pagado').reduce((s, p) => s + (p.total - p.abonado), 0)
  const totalCobrado   = pagos.filter(p => p.estado === 'Pagado').reduce((s, p) => s + p.total, 0)
  const totalPagos     = pagos.length

  const handleNuevo = (pago) => {
    const nuevos = [{ ...pago, id: Date.now(), createdAt: new Date().toISOString() }, ...pagos]
    guardar(nuevos); setPagos(nuevos)
    setModal(false); setSuccess('Pago registrado')
    setTimeout(() => setSuccess(''), 3000)
  }

  const handleAbonar = (id, monto) => {
    const nuevos = pagos.map(p => {
      if (p.id !== id) return p
      const abonado = Math.min(p.abonado + monto, p.total)
      const estado  = abonado >= p.total ? 'Pagado' : 'Parcial'
      return { ...p, abonado, estado }
    })
    guardar(nuevos); setPagos(nuevos)
    setSuccess('Abono registrado')
    setTimeout(() => setSuccess(''), 3000)
  }

  const handleEliminar = (id) => {
    const nuevos = pagos.filter(p => p.id !== id)
    guardar(nuevos); setPagos(nuevos)
  }

  return (
    <main className="page-content">
      <div className="page-header">
        <div className="page-header-left">
          <h1>💳 Pagos y Cuentas</h1>
          <p>Registro de pagos y abonos de clientes por servicios de reparación</p>
        </div>
        <button id="btn-nuevo-pago" className="btn btn-primary" onClick={() => setModal(true)}>
          ＋ Registrar Pago
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 'var(--spacing-xl)' }}>
        {[
          { label: 'Total Cuentas',   value: totalPagos,                  icon: '📋', cls: 'blue'   },
          { label: 'Por Cobrar (L.)', value: `L. ${totalPendiente.toFixed(2)}`, icon: '⏳', cls: 'orange' },
          { label: 'Cobrado (L.)',    value: `L. ${totalCobrado.toFixed(2)}`,   icon: '💰', cls: 'green'  }
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`stat-card-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-card-value" style={{ fontSize: s.label.includes('L.') ? 22 : 32 }}>{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>✅ {success}</div>}

      {/* Filtros estado */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
        {['todos', ...ESTADO_PAGO].map(e => {
          const c = COLOR_ESTADO[e]
          const activo = filtroE === e
          return (
            <button key={e} id={`filtro-pago-${e}`} onClick={() => setFiltroE(e)} style={{
              padding: '6px 16px', borderRadius: 'var(--radius-full)',
              border:      `1px solid ${activo && c ? c.border : 'var(--clr-border)'}`,
              background:  activo && c ? c.bg : 'transparent',
              color:       activo && c ? c.color : 'var(--clr-text-muted)',
              fontWeight: 600, fontSize: 12, cursor: 'pointer', transition: 'all 0.15s'
            }}>
              {e === 'todos' ? '📋 Todos' : e}
            </button>
          )
        })}
      </div>

      {/* Tabla */}
      <div className="card">
        <div className="card-header">
          <h2>💳 Cuentas Registradas</h2>
          <span style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>{pagosFiltrados.length} cuenta{pagosFiltrados.length !== 1 ? 's' : ''}</span>
        </div>
        {pagosFiltrados.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💳</div>
            <h3>{filtroE === 'todos' ? 'Sin pagos registrados' : `Sin cuentas "${filtroE}"`}</h3>
            <p>Registra el pago de un cliente por su servicio de reparación</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente / Equipo</th>
                <th>Servicio</th>
                <th>Método</th>
                <th>Total</th>
                <th>Abonado</th>
                <th>Saldo</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {pagosFiltrados.map(p => {
                const saldo = p.total - p.abonado
                const ec    = COLOR_ESTADO[p.estado] || COLOR_ESTADO['Pendiente']
                return (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)' }}>{p.cliente}</div>
                      <div style={{ fontSize: 11, color: 'var(--clr-text-muted)' }}>{p.equipo}</div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--clr-text-secondary)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.servicio || '—'}
                    </td>
                    <td style={{ fontSize: 12 }}>{p.metodo || '—'}</td>
                    <td style={{ fontWeight: 700, color: 'var(--clr-text-primary)' }}>
                      L. {Number(p.total).toFixed(2)}
                    </td>
                    <td style={{ color: '#34d399', fontWeight: 600 }}>
                      L. {Number(p.abonado).toFixed(2)}
                    </td>
                    <td style={{ color: saldo > 0 ? '#f87171' : '#34d399', fontWeight: 700 }}>
                      L. {saldo.toFixed(2)}
                    </td>
                    <td>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: ec.bg, color: ec.color, border: `1px solid ${ec.border}` }}>
                        {p.estado}
                      </span>
                    </td>
                    <td style={{ fontSize: 11, color: 'var(--clr-text-muted)' }}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString('es-HN') : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                        {p.estado !== 'Pagado' && (
                          <button id={`abonar-${p.id}`} className="btn btn-primary btn-sm"
                            onClick={() => {
                              const monto = parseFloat(prompt(`Monto a abonar (saldo: L. ${saldo.toFixed(2)})`) || 0)
                              if (monto > 0) handleAbonar(p.id, monto)
                            }}>
                            💰 Abonar
                          </button>
                        )}
                        <button id={`del-pago-${p.id}`} className="btn btn-danger btn-sm" onClick={() => handleEliminar(p.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <ModalPago equipos={equipos} onClose={() => setModal(false)} onSaved={handleNuevo} />
      )}
    </main>
  )
}

function ModalPago ({ equipos, onClose, onSaved }) {
  const [cliente,  setCliente]  = useState('')
  const [equipoId, setEquipoId] = useState('')
  const [servicio, setServicio] = useState('')
  const [total,    setTotal]    = useState('')
  const [abonado,  setAbonado]  = useState('')
  const [metodo,   setMetodo]   = useState('Efectivo')
  const [notas,    setNotas]    = useState('')
  const [error,    setError]    = useState('')

  const equipoSel = equipos.find(e => String(e.id) === String(equipoId))

  // Auto-rellenar cliente al elegir equipo
  useEffect(() => {
    if (equipoSel?.Costumer?.name) setCliente(equipoSel.Costumer.name)
  }, [equipoSel])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!cliente.trim()) { setError('El cliente es requerido'); return }
    if (!total || isNaN(total) || Number(total) <= 0) { setError('El total debe ser mayor a 0'); return }
    const ab     = parseFloat(abonado || 0)
    const tot    = parseFloat(total)
    const estado = ab >= tot ? 'Pagado' : ab > 0 ? 'Parcial' : 'Pendiente'
    onSaved({
      cliente, equipo: equipoSel?.name || '—',
      servicio, total: tot, abonado: ab,
      metodo, estado, notas
    })
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-container" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h2>💳 Registrar Pago</h2>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {error && <div className="alert alert-danger">⚠️ {error}</div>}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="pago-equipo">Equipo Reparado</label>
                <select id="pago-equipo" className="form-select" value={equipoId} onChange={e => setEquipoId(e.target.value)}>
                  <option value="">— Sin equipo específico —</option>
                  {equipos.map(eq => (
                    <option key={eq.id} value={eq.id}>{eq.name}{eq.Costumer ? ` — ${eq.Costumer.name}` : ''}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pago-cliente">Nombre del Cliente <span style={{ color: 'var(--clr-danger)' }}>*</span></label>
                <input id="pago-cliente" className="form-input" value={cliente} onChange={e => setCliente(e.target.value)} placeholder="Juan Pérez" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pago-servicio">Descripción del Servicio</label>
              <input id="pago-servicio" className="form-input" value={servicio} onChange={e => setServicio(e.target.value)} placeholder="Ej: Cambio de pantalla, limpieza, reparación placa..." />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="pago-total">Total a Cobrar (L.) <span style={{ color: 'var(--clr-danger)' }}>*</span></label>
                <input id="pago-total" className="form-input" type="number" min="0" step="0.01" value={total} onChange={e => setTotal(e.target.value)} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pago-abonado">Abono Inicial (L.)</label>
                <input id="pago-abonado" className="form-input" type="number" min="0" step="0.01" value={abonado} onChange={e => setAbonado(e.target.value)} placeholder="0.00" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Método de Pago</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {METODOS_PAGO.map(m => (
                  <button key={m} type="button" onClick={() => setMetodo(m)} style={{
                    padding: '7px 16px', borderRadius: 'var(--radius-full)',
                    border: `1.5px solid ${metodo === m ? 'var(--clr-primary)' : 'var(--clr-border)'}`,
                    background: metodo === m ? 'var(--clr-primary-glow)' : 'transparent',
                    color: metodo === m ? 'var(--clr-primary)' : 'var(--clr-text-muted)',
                    fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s'
                  }}>{m}</button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pago-notas">Notas</label>
              <textarea id="pago-notas" className="form-textarea" rows={2} value={notas} onChange={e => setNotas(e.target.value)} placeholder="Observaciones del cobro..." />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" id="pago-guardar" className="btn btn-primary">💳 Registrar Pago</button>
          </div>
        </form>
      </div>
    </div>
  )
}
