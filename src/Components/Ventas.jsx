import React, { useState, useEffect, useCallback } from 'react'

const API = 'http://localhost:3001/api'

const ESTADOS_VENTA = ['Vendido', 'Dado de baja', 'Donado', 'Pérdida total']
const ESTADO_COLOR  = {
  'Vendido':       { bg: 'rgba(52,211,153,0.12)',  color: '#34d399', border: 'rgba(52,211,153,0.3)'  },
  'Dado de baja':  { bg: 'rgba(251,191,36,0.12)',  color: '#fbbf24', border: 'rgba(251,191,36,0.3)'  },
  'Donado':        { bg: 'rgba(79,142,247,0.12)',  color: '#4f8ef7', border: 'rgba(79,142,247,0.3)'  },
  'Pérdida total': { bg: 'rgba(248,113,113,0.12)', color: '#f87171', border: 'rgba(248,113,113,0.3)' }
}

export default function Ventas () {
  const [ventas, setVentas]         = useState([])
  const [equipos, setEquipos]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [modalOpen, setModalOpen]   = useState(false)
  const [success, setSuccess]       = useState('')
  const [error, setError]           = useState('')

  // Cargar historial de ventas/bajas (equipos Entregados o dado de baja)
  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch(`${API}/equipment?estado=Entregado`)
      const d = await r.json()
      setVentas(Array.isArray(d) ? d : [])
    } catch { setError('Error cargando ventas') }
    finally  { setLoading(false) }
  }, [])

  const cargarEquipos = useCallback(async () => {
    try {
      const r = await fetch(`${API}/equipment`)
      const d = await r.json()
      setEquipos(Array.isArray(d) ? d.filter(e => e.estado === 'Listo') : [])
    } catch {}
  }, [])

  useEffect(() => { cargar(); cargarEquipos() }, [cargar, cargarEquipos])

  // Stats
  const totalVentas  = ventas.length
  const totalEquipos = equipos.length // listos para entregar

  return (
    <main className="page-content">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>🛒 Ventas y Bajas</h1>
          <p>Registro de equipos entregados, vendidos o dados de baja</p>
        </div>
        <button id="btn-registrar-venta" className="btn btn-primary" onClick={() => { setModalOpen(true); cargarEquipos() }}>
          ＋ Registrar Entrega / Baja
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 'var(--spacing-xl)' }}>
        {[
          { label: 'Equipos Entregados',  value: totalVentas,  icon: '📦', cls: 'green'  },
          { label: 'Listos para Entregar',value: totalEquipos, icon: '✅', cls: 'blue'   },
          { label: 'Este Mes',            value: ventas.filter(v => new Date(v.updatedAt).getMonth() === new Date().getMonth()).length, icon: '📅', cls: 'orange' }
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`stat-card-icon ${s.cls}`}>{s.icon}</div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>✅ {success}</div>}
      {error   && <div className="alert alert-danger"  style={{ marginBottom: 16 }}>⚠️ {error}</div>}

      {/* Tabla de equipos entregados */}
      <div className="card">
        <div className="card-header">
          <h2>📦 Historial de Entregas y Bajas</h2>
          <span style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>{ventas.length} registro{ventas.length !== 1 ? 's' : ''}</span>
        </div>
        {loading ? (
          <div style={{ padding: 'var(--spacing-lg)' }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 52, marginBottom: 8, borderRadius: 8 }} />)}
          </div>
        ) : ventas.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🛒</div>
            <h3>Sin entregas registradas</h3>
            <p>Cuando un equipo sea entregado o dado de baja, aparecerá aquí</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Equipo</th>
                <th>Cliente</th>
                <th>Tipo</th>
                <th>Prioridad</th>
                <th>Fecha Ingreso</th>
                <th>Fecha Entrega</th>
                <th style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map(eq => (
                <tr key={eq.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)' }}>{eq.name}</div>
                    {eq.description && (
                      <div style={{ fontSize: 11, color: 'var(--clr-text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {eq.description}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: 13 }}>{eq.Costumer?.name || '—'}</td>
                  <td style={{ fontSize: 13 }}>{eq.EquipmentType?.name || '—'}</td>
                  <td>
                    <span className={`badge badge-priority-${(eq.priority||'media').toLowerCase()}`}>
                      <span className="badge-dot" />{eq.priority || 'Media'}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>
                    {eq.admissionDate ? new Date(eq.admissionDate).toLocaleDateString('es-HN') : '—'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>
                    {eq.updatedAt ? new Date(eq.updatedAt).toLocaleDateString('es-HN') : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                      <button id={`reabrir-eq-${eq.id}`} className="btn btn-outline btn-sm"
                        title="Reabrir para reparación"
                        onClick={async () => {
                          await fetch(`${API}/equipment/${eq.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ estado: 'En reparación' }) })
                          setSuccess('Equipo reabierto'); cargar()
                          setTimeout(() => setSuccess(''), 3000)
                        }}>🔄 Reabrir</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal: registrar entrega/baja */}
      {modalOpen && (
        <ModalEntrega
          equipos={equipos}
          onClose={() => setModalOpen(false)}
          onSaved={(msg) => { setModalOpen(false); setSuccess(msg); cargar(); setTimeout(() => setSuccess(''), 4000) }}
        />
      )}
    </main>
  )
}

function ModalEntrega ({ equipos, onClose, onSaved }) {
  const [equipoId, setEquipoId]   = useState('')
  const [motivo, setMotivo]       = useState('Vendido')
  const [notas, setNotas]         = useState('')
  const [precio, setPrecio]       = useState('')
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!equipoId) { setError('Selecciona un equipo'); return }
    setSaving(true); setError('')
    try {
      // Actualizar estado del equipo a Entregado y agregar notas
      const nuevoDesc = notas ? `[${motivo}] ${notas}` : `[${motivo}]`
      const r = await fetch(`http://localhost:3001/api/equipment/${equipoId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'Entregado', description: nuevoDesc })
      })
      if (r.ok) {
        onSaved(`Equipo registrado como "${motivo}" exitosamente`)
      } else { const d = await r.json(); setError(d.message || 'Error') }
    } catch { setError('Sin conexión con el servidor') }
    finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-container" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h2>📦 Registrar Entrega / Baja</h2>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {error && <div className="alert alert-danger">⚠️ {error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="venta-equipo">Equipo (listos para entrega) <span style={{ color: 'var(--clr-danger)' }}>*</span></label>
              <select id="venta-equipo" className="form-select" value={equipoId} onChange={e => setEquipoId(e.target.value)}>
                <option value="">— Seleccionar equipo —</option>
                {equipos.map(eq => (
                  <option key={eq.id} value={eq.id}>{eq.name} {eq.Costumer ? `— ${eq.Costumer.name}` : ''}</option>
                ))}
              </select>
              {equipos.length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--clr-warning)', marginTop: 4 }}>
                  ⚠ No hay equipos con estado "Listo". Cámbiale el estado primero en Mantenimiento.
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Motivo de Cierre</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {ESTADOS_VENTA.map(e => {
                  const c = ESTADO_COLOR[e]
                  return (
                    <button key={e} type="button" onClick={() => setMotivo(e)} style={{
                      padding: '7px 16px', borderRadius: 'var(--radius-full)',
                      border: `1.5px solid ${c.border}`,
                      background: motivo === e ? c.bg : 'transparent',
                      color: c.color, fontWeight: 600, fontSize: 13, cursor: 'pointer',
                      transition: 'all 0.15s'
                    }}>{e}</button>
                  )
                })}
              </div>
            </div>

            {motivo === 'Vendido' && (
              <div className="form-group">
                <label className="form-label" htmlFor="venta-precio">Precio de Venta (L.)</label>
                <input id="venta-precio" className="form-input" type="number" min="0" step="0.01"
                  value={precio} onChange={e => setPrecio(e.target.value)} placeholder="0.00" />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="venta-notas">Notas adicionales</label>
              <textarea id="venta-notas" className="form-textarea" rows={2}
                value={notas} onChange={e => setNotas(e.target.value)}
                placeholder="Observaciones sobre la entrega o baja..." />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" id="venta-guardar" className="btn btn-primary" disabled={saving}>
              {saving ? '⏳ Guardando...' : '📦 Registrar ' + motivo}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
