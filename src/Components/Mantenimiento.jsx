import React, { useState, useEffect, useCallback } from 'react'
import { UrlEquipment, UrlEquipmentById, UrlEquipmentType, UrlCustomer, UrlEquipmentModel, UrlEquipment as UrlEq } from '../Utils/Url'

// ── Constantes ──────────────────────────────────────────────
const PRIORIDADES = ['Alta', 'Media', 'Baja']
const ESTADOS     = ['Recibido', 'En diagnóstico', 'En reparación', 'Listo', 'Entregado']
const TIPO_ICON   = { laptop:'💻', celular:'📱', tablet:'📱', television:'📺', tv:'📺', impresora:'🖨️', consola:'🎮', pc:'🖥️', escritorio:'🖥️' }

function getIcon (tipo = '') {
  const t = tipo.toLowerCase()
  for (const k of Object.keys(TIPO_ICON)) if (t.includes(k)) return TIPO_ICON[k]
  return '🔌'
}

const prioClasses  = { Alta: 'badge-priority-high', Media: 'badge-priority-medium', Baja: 'badge-priority-low' }
const estadoEmojis = { Recibido:'📥', 'En diagnóstico':'🔬', 'En reparación':'🔧', Listo:'✅', Entregado:'📦' }

// ── Componente principal ─────────────────────────────────────
export default function Mantenimiento () {
  const [tab, setTab] = useState('equipos') // 'equipos' | 'diagnosticos'

  return (
    <main className="page-content">
      {/* ── Encabezado ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>🛠️ Mantenimiento</h1>
          <p>Registra equipos y diagnósticos técnicos del taller</p>
        </div>
      </div>

      {/* ── Pestañas ── */}
      <div style={{
        display: 'flex', gap: 4,
        background: 'var(--clr-bg-card)',
        border: '1px solid var(--clr-border)',
        borderRadius: 'var(--radius-lg)',
        padding: 4, marginBottom: 'var(--spacing-lg)',
        width: 'fit-content'
      }}>
        {[
          { key: 'equipos',      label: '🔧 Equipos' },
          { key: 'diagnosticos', label: '🔬 Diagnósticos' }
        ].map(t => (
          <button
            key={t.key}
            id={`tab-${t.key}`}
            onClick={() => setTab(t.key)}
            style={{
              padding: '8px 24px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
              fontSize: 14,
              transition: 'all 0.2s',
              background: tab === t.key ? 'var(--clr-primary)' : 'transparent',
              color:      tab === t.key ? 'white' : 'var(--clr-text-muted)'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Contenido de pestaña ── */}
      {tab === 'equipos'      && <TabEquipos />}
      {tab === 'diagnosticos' && <TabDiagnosticos />}
    </main>
  )
}

// ══════════════════════════════════════════════════════════════
//  TAB EQUIPOS
// ══════════════════════════════════════════════════════════════
function TabEquipos () {
  const [equipos, setEquipos]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [filtroEstado, setFiltroE]  = useState('')
  const [filtroPrio, setFiltroP]    = useState('')
  const [modalOpen, setModalOpen]   = useState(false)
  const [editando, setEditando]     = useState(null)
  const [deleteConfirm, setDelConf] = useState(null)
  const [success, setSuccess]       = useState('')
  const [error, setError]           = useState('')

  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search)       params.set('search', search)
      if (filtroEstado) params.set('estado',  filtroEstado)
      if (filtroPrio)   params.set('priority', filtroPrio)
      const r = await fetch(`${UrlEquipment()}?${params}`)
      setEquipos(await r.json())
    } catch { setError('Error cargando equipos') }
    finally  { setLoading(false) }
  }, [search, filtroEstado, filtroPrio])

  useEffect(() => { cargar() }, [cargar])

  const handleEliminar = async (id) => {
    try {
      await fetch(UrlEquipmentById(id), { method: 'DELETE' })
      setSuccess('Equipo eliminado'); setDelConf(null); cargar()
      setTimeout(() => setSuccess(''), 3000)
    } catch { setError('Error al eliminar') }
  }

  const handleEstado = async (eq, nuevoEstado) => {
    try {
      await fetch(UrlEquipmentById(eq.id), {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      })
      cargar()
    } catch {}
  }

  return (
    <>
      {success && <div className="alert alert-success" style={{ marginBottom: 12 }}>✅ {success}</div>}
      {error   && <div className="alert alert-danger"  style={{ marginBottom: 12 }}>⚠️ {error}</div>}

      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap' }}>
        <input
          id="equipo-search"
          className="form-input"
          style={{ maxWidth: 280, flex: 1 }}
          placeholder="🔍 Buscar equipo..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select id="equipo-filtro-estado" className="form-select" style={{ maxWidth: 180 }} value={filtroEstado} onChange={e => setFiltroE(e.target.value)}>
          <option value="">📋 Todos los estados</option>
          {ESTADOS.map(e => <option key={e} value={e}>{estadoEmojis[e]} {e}</option>)}
        </select>
        <select id="equipo-filtro-prio" className="form-select" style={{ maxWidth: 160 }} value={filtroPrio} onChange={e => setFiltroP(e.target.value)}>
          <option value="">🔵 Toda prioridad</option>
          {PRIORIDADES.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <button id="btn-nuevo-equipo" className="btn btn-primary" onClick={() => { setEditando(null); setModalOpen(true) }}>
          ＋ Nuevo Equipo
        </button>
      </div>

      {/* Tabla */}
      <div className="card">
        <div className="card-header">
          <h2>⚙️ Equipos Registrados</h2>
          <span style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>{equipos.length} equipo{equipos.length !== 1 ? 's' : ''}</span>
        </div>
        {loading ? (
          <div style={{ padding: 'var(--spacing-lg)' }}>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 52, marginBottom: 8, borderRadius: 8 }} />)}</div>
        ) : equipos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔧</div>
            <h3>No hay equipos registrados</h3>
            <p>Agrega el primer equipo del taller</p>
            <button id="empty-nuevo-equipo" className="btn btn-primary" onClick={() => setModalOpen(true)}>＋ Agregar Equipo</button>
          </div>
        ) : (
          <table className="data-table">
            <thead><tr>
              <th>Equipo</th><th>Cliente</th><th>Tipo</th>
              <th>Estado</th><th>Prioridad</th><th>Ingreso</th><th style={{textAlign:'right'}}>Acciones</th>
            </tr></thead>
            <tbody>
              {equipos.map(eq => (
                <tr key={eq.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 22 }}>{getIcon(eq.EquipmentType?.name)}</span>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)' }}>{eq.name}</div>
                        {eq.description && <div style={{ fontSize: 11, color: 'var(--clr-text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{eq.description}</div>}
                      </div>
                    </div>
                  </td>
                  <td>{eq.Costumer?.name || <span style={{ color: 'var(--clr-text-muted)' }}>—</span>}</td>
                  <td>{eq.EquipmentType?.name || '—'}</td>
                  <td>
                    <select
                      className="form-select" style={{ padding: '4px 8px', fontSize: 12, minWidth: 130 }}
                      value={eq.estado}
                      onChange={e => handleEstado(eq, e.target.value)}
                    >
                      {ESTADOS.map(s => <option key={s} value={s}>{estadoEmojis[s]} {s}</option>)}
                    </select>
                  </td>
                  <td>
                    <span className={`badge ${prioClasses[eq.priority] || 'badge-priority-medium'}`}>
                      <span className="badge-dot" />{eq.priority}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>
                    {eq.admissionDate ? new Date(eq.admissionDate).toLocaleDateString('es-HN') : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                      <button id={`edit-eq-${eq.id}`} className="btn btn-outline btn-sm" onClick={() => { setEditando(eq); setModalOpen(true) }}>✏️</button>
                      <button id={`del-eq-${eq.id}`}  className="btn btn-danger btn-sm"  onClick={() => setDelConf(eq)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Equipo */}
      {modalOpen && (
        <ModalEquipo
          equipo={editando}
          onClose={() => { setModalOpen(false); setEditando(null) }}
          onSaved={() => { setModalOpen(false); setEditando(null); cargar(); setSuccess(editando ? 'Equipo actualizado' : 'Equipo registrado'); setTimeout(() => setSuccess(''), 3000) }}
        />
      )}

      {/* Confirm Delete */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDelConf(null)}>
          <div className="modal-container" style={{ maxWidth: 420 }}>
            <div className="modal-header"><h2>🗑️ Eliminar Equipo</h2><button className="modal-close-btn" onClick={() => setDelConf(null)}>✕</button></div>
            <div className="modal-body">
              <div className="alert alert-warning">¿Seguro que deseas eliminar <strong>"{deleteConfirm.name}"</strong>? Se eliminarán también sus diagnósticos.</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDelConf(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => handleEliminar(deleteConfirm.id)}>🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Modal Equipo (crear / editar) ────────────────────────────
function ModalEquipo ({ equipo, onClose, onSaved }) {
  const [tipos, setTipos]         = useState([])
  const [clientes, setClientes]   = useState([])
  const [modelos, setModelos]     = useState([])
  const [name, setName]           = useState(equipo?.name || '')
  const [description, setDesc]    = useState(equipo?.description || '')
  const [priority, setPriority]   = useState(equipo?.priority || 'Media')
  const [estado, setEstado]       = useState(equipo?.estado || 'Recibido')
  const [tipoId, setTipoId]       = useState(equipo?.equipmentTypeId || '')
  const [modeloId, setModeloId]   = useState(equipo?.modelId || '')
  const [clienteId, setClienteId] = useState(equipo?.costumerId || '')
  const [fecha, setFecha]         = useState(equipo?.admissionDate || new Date().toISOString().split('T')[0])
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  useEffect(() => {
    fetch(UrlEquipmentType()).then(r => r.json()).then(d => setTipos(Array.isArray(d) ? d : [])).catch(() => {})
    fetch(UrlCustomer()).then(r => r.json()).then(d => setClientes(Array.isArray(d) ? d : [])).catch(() => {})
  }, [])

  // Cargar modelos al cambiar tipo
  useEffect(() => {
    if (!tipoId) { setModelos([]); setModeloId(''); return }
    fetch(`${UrlEquipmentModel()}?typeId=${tipoId}`)
      .then(r => r.json())
      .then(d => { setModelos(Array.isArray(d) ? d : []); if (!equipo?.modelId) setModeloId('') })
      .catch(() => {})
  }, [tipoId]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) { setError('El nombre es requerido'); return }
    setSaving(true); setError('')
    try {
      const url    = equipo ? UrlEquipmentById(equipo.id) : UrlEquipment()
      const method = equipo ? 'PUT' : 'POST'
      const r = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, priority, estado, admissionDate: fecha, costumerId: clienteId || undefined, equipmentTypeId: tipoId || undefined, modelId: modeloId || undefined })
      })
      if (r.ok) { onSaved() } else { const d = await r.json(); setError(d.message || 'Error') }
    } catch { setError('Sin conexión con el servidor') }
    finally { setSaving(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-container">
        <div className="modal-header">
          <h2>{equipo ? '✏️ Editar Equipo' : '➕ Nuevo Equipo'}</h2>
          <button id="modal-close-equipo" className="modal-close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {error && <div className="alert alert-danger">⚠️ {error}</div>}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="m-eq-tipo">Tipo de Equipo</label>
                <select id="m-eq-tipo" className="form-select" value={tipoId} onChange={e => { setTipoId(e.target.value); setModeloId('') }}>
                  <option value="">— Sin tipo —</option>
                  {tipos.map(t => <option key={t.id} value={t.id}>{getIcon(t.name)} {t.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="m-eq-modelo">Modelo</label>
                <select id="m-eq-modelo" className="form-select" value={modeloId} onChange={e => { setModeloId(e.target.value); if (e.target.value) { const m = modelos.find(x => String(x.id) === e.target.value); if (m && !name) setName(m.name) } }} disabled={modelos.length === 0}>
                  <option value="">{tipoId ? '— Seleccionar modelo —' : '— Selecciona tipo primero —'}</option>
                  {modelos.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="m-eq-cliente">Cliente Asignado</label>
                <select id="m-eq-cliente" className="form-select" value={clienteId} onChange={e => setClienteId(e.target.value)}>
                  <option value="">— Sin asignar —</option>
                  {clientes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="m-eq-nombre">Nombre / Modelo <span style={{ color: 'var(--clr-danger)' }}>*</span></label>
              <input id="m-eq-nombre" className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Dell Inspiron 15 / iPhone 13" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="m-eq-desc">Descripción del Problema</label>
              <textarea id="m-eq-desc" className="form-textarea" rows={3} value={description} onChange={e => setDesc(e.target.value)} placeholder="Describe el problema reportado por el cliente..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="m-eq-prio">Prioridad</label>
                <select id="m-eq-prio" className="form-select" value={priority} onChange={e => setPriority(e.target.value)}>
                  {PRIORIDADES.map(p => <option key={p} value={p}>{p === 'Alta' ? '🔴 Alta' : p === 'Media' ? '🟡 Media' : '🟢 Baja'}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="m-eq-estado">Estado</label>
                <select id="m-eq-estado" className="form-select" value={estado} onChange={e => setEstado(e.target.value)}>
                  {ESTADOS.map(s => <option key={s} value={s}>{estadoEmojis[s]} {s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="m-eq-fecha">Fecha de Ingreso</label>
                <input id="m-eq-fecha" className="form-input" type="date" value={fecha} onChange={e => setFecha(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" id="m-eq-guardar" className="btn btn-primary" disabled={saving}>
              {saving ? '⏳ Guardando...' : equipo ? '💾 Actualizar' : '🔧 Registrar Equipo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
//  TAB DIAGNÓSTICOS
// ══════════════════════════════════════════════════════════════
function TabDiagnosticos () {
  const [diagnosticos, setDiagnosticos] = useState([])
  const [loading, setLoading]           = useState(true)
  const [modalOpen, setModalOpen]       = useState(false)
  const [editando, setEditando]         = useState(null)
  const [deleteConfirm, setDelConf]     = useState(null)
  const [success, setSuccess]           = useState('')
  const [error, setError]               = useState('')

  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch(`http://localhost:3001/api/diagnosis`)
      setDiagnosticos(await r.json())
    } catch { setError('Error cargando diagnósticos') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const handleEliminar = async (id) => {
    try {
      await fetch(`http://localhost:3001/api/diagnosis/${id}`, { method: 'DELETE' })
      setSuccess('Diagnóstico eliminado'); setDelConf(null); cargar()
      setTimeout(() => setSuccess(''), 3000)
    } catch { setError('Error al eliminar') }
  }

  return (
    <>
      {success && <div className="alert alert-success" style={{ marginBottom: 12 }}>✅ {success}</div>}
      {error   && <div className="alert alert-danger"  style={{ marginBottom: 12 }}>⚠️ {error}</div>}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--spacing-md)' }}>
        <button id="btn-nuevo-diag" className="btn btn-primary" onClick={() => { setEditando(null); setModalOpen(true) }}>
          ＋ Nuevo Diagnóstico
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>🔬 Diagnósticos Registrados</h2>
          <span style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>{diagnosticos.length} registro{diagnosticos.length !== 1 ? 's' : ''}</span>
        </div>
        {loading ? (
          <div style={{ padding: 'var(--spacing-lg)' }}>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 52, marginBottom: 8, borderRadius: 8 }} />)}</div>
        ) : diagnosticos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔬</div>
            <h3>No hay diagnósticos registrados</h3>
            <p>Registra el primer diagnóstico técnico</p>
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>＋ Nuevo Diagnóstico</button>
          </div>
        ) : (
          <table className="data-table">
            <thead><tr>
              <th>Equipo</th><th>Cliente</th><th>Diagnóstico</th>
              <th>Técnico</th><th>Costo Est.</th><th>Tiempo Est.</th><th>Fecha</th>
              <th style={{textAlign:'right'}}>Acciones</th>
            </tr></thead>
            <tbody>
              {diagnosticos.map(d => (
                <tr key={d.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)' }}>{d.Equipment?.name || '—'}</div>
                    <div style={{ fontSize: 11 }}>
                      <span className={`badge ${prioClasses[d.Equipment?.priority] || 'badge-priority-medium'}`} style={{ fontSize: 10 }}>
                        <span className="badge-dot" />{d.Equipment?.priority}
                      </span>
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>{d.Equipment?.Costumer?.name || '—'}</td>
                  <td style={{ maxWidth: 220 }}>
                    <div style={{ fontSize: 13, color: 'var(--clr-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {d.diagnosis || '—'}
                    </div>
                    {d.problemDescription && (
                      <div style={{ fontSize: 11, color: 'var(--clr-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        Prob: {d.problemDescription}
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: 13 }}>{d.technician || '—'}</td>
                  <td style={{ fontSize: 13, color: 'var(--clr-accent)', fontWeight: 600 }}>
                    {d.estimatedCost ? `L. ${Number(d.estimatedCost).toLocaleString('es-HN', { minimumFractionDigits: 2 })}` : '—'}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>{d.estimatedTime || '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>
                    {d.createdAt ? new Date(d.createdAt).toLocaleDateString('es-HN') : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                      <button id={`edit-diag-${d.id}`} className="btn btn-outline btn-sm" onClick={() => { setEditando(d); setModalOpen(true) }}>✏️</button>
                      <button id={`del-diag-${d.id}`}  className="btn btn-danger btn-sm"  onClick={() => setDelConf(d)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <ModalDiagnostico
          diagnostico={editando}
          onClose={() => { setModalOpen(false); setEditando(null) }}
          onSaved={() => { setModalOpen(false); setEditando(null); cargar(); setSuccess(editando ? 'Diagnóstico actualizado' : 'Diagnóstico registrado'); setTimeout(() => setSuccess(''), 3000) }}
        />
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDelConf(null)}>
          <div className="modal-container" style={{ maxWidth: 420 }}>
            <div className="modal-header"><h2>🗑️ Eliminar Diagnóstico</h2><button className="modal-close-btn" onClick={() => setDelConf(null)}>✕</button></div>
            <div className="modal-body"><div className="alert alert-warning">¿Confirmar eliminación del diagnóstico de <strong>"{deleteConfirm.Equipment?.name}"</strong>?</div></div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDelConf(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => handleEliminar(deleteConfirm.id)}>🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Modal Diagnóstico ────────────────────────────────────────
function ModalDiagnostico ({ diagnostico, onClose, onSaved }) {
  const [equipos, setEquipos]           = useState([])
  const [equipoId, setEquipoId]         = useState(diagnostico?.equipmentId || '')
  const [problemDesc, setProblemDesc]   = useState(diagnostico?.problemDescription || '')
  const [diagText, setDiagText]         = useState(diagnostico?.diagnosis || '')
  const [solucion, setSolucion]         = useState(diagnostico?.proposedSolution || '')
  const [costo, setCosto]               = useState(diagnostico?.estimatedCost || '')
  const [tiempo, setTiempo]             = useState(diagnostico?.estimatedTime || '')
  const [tecnico, setTecnico]           = useState(diagnostico?.technician || '')
  const [saving, setSaving]             = useState(false)
  const [error, setError]               = useState('')

  useEffect(() => {
    fetch(UrlEq()).then(r => r.json()).then(d => setEquipos(Array.isArray(d) ? d : [])).catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!equipoId)    { setError('Selecciona un equipo'); return }
    if (!diagText.trim()) { setError('El diagnóstico técnico es requerido'); return }
    setSaving(true); setError('')
    try {
      const url    = diagnostico ? `http://localhost:3001/api/diagnosis/${diagnostico.id}` : 'http://localhost:3001/api/diagnosis'
      const method = diagnostico ? 'PUT' : 'POST'
      const r = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipmentId: equipoId,
          problemDescription: problemDesc,
          diagnosis: diagText,
          proposedSolution: solucion,
          estimatedCost: costo ? parseFloat(costo) : null,
          estimatedTime: tiempo,
          technician: tecnico
        })
      })
      if (r.ok) { onSaved() } else { const d = await r.json(); setError(d.message || 'Error') }
    } catch { setError('Sin conexión con el servidor') }
    finally { setSaving(false) }
  }

  const seccion = (emoji, label) => (
    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--clr-border)', paddingBottom: 6, marginTop: 4 }}>
      {emoji} {label}
    </div>
  )

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-container" style={{ maxWidth: 680 }}>
        <div className="modal-header">
          <h2>{diagnostico ? '✏️ Editar Diagnóstico' : '🔬 Nuevo Diagnóstico'}</h2>
          <button id="modal-close-diag" className="modal-close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {error && <div className="alert alert-danger">⚠️ {error}</div>}

            {seccion('🔧', 'Equipo')}
            <div className="form-group">
              <label className="form-label" htmlFor="m-diag-equipo">Equipo a Diagnosticar <span style={{ color: 'var(--clr-danger)' }}>*</span></label>
              <select id="m-diag-equipo" className="form-select" value={equipoId} onChange={e => setEquipoId(e.target.value)}>
                <option value="">— Seleccionar equipo —</option>
                {equipos.map(eq => (
                  <option key={eq.id} value={eq.id}>
                    {getIcon(eq.EquipmentType?.name)} {eq.name}{eq.Costumer ? ` — ${eq.Costumer.name}` : ''}
                  </option>
                ))}
              </select>
            </div>

            {seccion('📋', 'Diagnóstico Técnico')}
            <div className="form-group">
              <label className="form-label" htmlFor="m-diag-problema">Descripción del Problema</label>
              <textarea id="m-diag-problema" className="form-textarea" rows={2} value={problemDesc} onChange={e => setProblemDesc(e.target.value)} placeholder="¿Qué reporta el cliente?" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="m-diag-diag">Diagnóstico Técnico <span style={{ color: 'var(--clr-danger)' }}>*</span></label>
              <textarea id="m-diag-diag" className="form-textarea" rows={3} value={diagText} onChange={e => setDiagText(e.target.value)} placeholder="Descripción técnica del problema encontrado..." />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="m-diag-sol">Solución Propuesta</label>
              <textarea id="m-diag-sol" className="form-textarea" rows={2} value={solucion} onChange={e => setSolucion(e.target.value)} placeholder="¿Cómo se resolverá el problema?" />
            </div>

            {seccion('💰', 'Estimados')}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="m-diag-costo">Costo Estimado (L.)</label>
                <input id="m-diag-costo" className="form-input" type="number" min="0" step="0.01" value={costo} onChange={e => setCosto(e.target.value)} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="m-diag-tiempo">Tiempo Estimado</label>
                <input id="m-diag-tiempo" className="form-input" value={tiempo} onChange={e => setTiempo(e.target.value)} placeholder="Ej: 2-3 días hábiles" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="m-diag-tecnico">Técnico Asignado</label>
                <input id="m-diag-tecnico" className="form-input" value={tecnico} onChange={e => setTecnico(e.target.value)} placeholder="Nombre del técnico" />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancelar</button>
            <button type="submit" id="m-diag-guardar" className="btn btn-primary" disabled={saving}>
              {saving ? '⏳ Guardando...' : diagnostico ? '💾 Actualizar' : '🔬 Registrar Diagnóstico'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
