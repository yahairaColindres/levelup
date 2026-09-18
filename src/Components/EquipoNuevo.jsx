import React, { useState, useEffect } from 'react'
import { UrlCustomer } from '../Utils/Url'
import DiagnosticoNuevo from './DiagosticoNuevo'

const URL_EQUIPOS      = 'http://localhost:3001/api/equipment'
const URL_TIPO_EQUIPOS = 'http://localhost:3001/api/equipmentType'

const PRIORIDADES = ['Alta', 'Media', 'Baja']
const ESTADOS     = ['Recibido', 'En diagnóstico', 'En reparación', 'Listo', 'Entregado']

const TIPO_ICON = {
  laptop: '💻', celular: '📱', tablet: '📱',
  television: '📺', tv: '📺', impresora: '🖨️',
  consola: '🎮', default: '🔌'
}

function getEquipoIcon (tipo) {
  if (!tipo) return TIPO_ICON.default
  const t = tipo.toLowerCase()
  for (const key of Object.keys(TIPO_ICON)) {
    if (t.includes(key)) return TIPO_ICON[key]
  }
  return TIPO_ICON.default
}

export default function EquipoNuevo ({ handleClose }) {
  const [name, setName]           = useState('')
  const [description, setDesc]    = useState('')
  const [prioridad, setPrioridad] = useState('Media')
  const [estado, setEstado]       = useState('Recibido')
  const [tipoId, setTipoId]       = useState('')
  const [clienteId, setClienteId] = useState('')
  const [fechaIngreso, setFecha]  = useState(new Date().toISOString().split('T')[0])

  const [tipos, setTipos]         = useState([])
  const [clientes, setClientes]   = useState([])
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState(false)
  const [errors, setErrors]       = useState({})
  const [showDiag, setShowDiag]   = useState(false)
  const [equipoGuardadoId, setEquipoGuardadoId] = useState(null)

  useEffect(() => {
    // Cargar tipos de equipo
    fetch(URL_TIPO_EQUIPOS)
      .then(r => r.json())
      .then(data => {
        const lista = Array.isArray(data) ? data : []
        setTipos(lista)
        if (lista.length > 0) setTipoId(lista[0].id)
      })
      .catch(() => {})

    // Cargar clientes para asignación
    fetch(UrlCustomer())
      .then(r => r.json())
      .then(data => {
        const lista = Array.isArray(data) ? data : []
        setClientes(lista)
      })
      .catch(() => {})
  }, [])

  const validate = () => {
    const errs = {}
    if (!name.trim())     errs.name     = 'El nombre del equipo es requerido'
    if (!clienteId)       errs.clienteId = 'Debe seleccionar un cliente'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    setError('')
    try {
      const response = await fetch(URL_EQUIPOS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          priority: prioridad,
          estado,
          equipmentTypeId: tipoId || undefined,
          costumerId: clienteId || undefined,
          admissionDate: fechaIngreso
        })
      })
      const data = await response.json()
      if (response.ok) {
        setSuccess(true)
        setEquipoGuardadoId(data.id)
        // Preguntar si agregar diagnóstico inmediatamente
      } else {
        setError(data.message || 'Error al guardar el equipo')
      }
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setSaving(false)
    }
  }

  const tipoSeleccionado = tipos.find(t => String(t.id) === String(tipoId))
  const iconPreview = getEquipoIcon(tipoSeleccionado?.name || '')

  if (showDiag) {
    return (
      <div>
        <div style={{ marginBottom: 'var(--spacing-lg)' }}>
          <div className="alert alert-success">
            ✅ Equipo registrado exitosamente — ahora registra el diagnóstico
          </div>
        </div>
        <DiagnosticoNuevo handleClose={handleClose} equipoId={equipoGuardadoId} />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>

      {/* Alertas */}
      {success && !showDiag && (
        <div className="alert alert-success">
          ✅ Equipo registrado exitosamente
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowDiag(true)}>
              🔬 Agregar Diagnóstico
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleClose}>
              Terminar
            </button>
          </div>
        </div>
      )}
      {error && <div className="alert alert-danger">⚠️ {error}</div>}

      {/* Sección: Información del equipo */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: 'var(--clr-text-muted)',
        textTransform: 'uppercase', letterSpacing: 1,
        borderBottom: '1px solid var(--clr-border)', paddingBottom: 'var(--spacing-sm)'
      }}>
        🔧 Información del Equipo
      </div>

      {/* Vista previa del icono */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-md)' }}>
        <div style={{
          width: 64, height: 64, borderRadius: 'var(--radius-lg)',
          background: 'linear-gradient(135deg, #1a2540, #0f1726)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 36, border: '1px solid var(--clr-border)'
        }}>
          {iconPreview}
        </div>
        <div style={{ flex: 1 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="equipo-tipo">Tipo de Equipo</label>
            <select
              id="equipo-tipo"
              className="form-select"
              value={tipoId}
              onChange={e => setTipoId(e.target.value)}
            >
              {tipos.length === 0
                ? <option value="">Cargando tipos...</option>
                : tipos.map(t => (
                  <option key={t.id} value={t.id}>{t.name || t.description}</option>
                ))}
            </select>
          </div>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label" htmlFor="equipo-nombre">
            Nombre / Modelo del Equipo <span style={{ color: 'var(--clr-danger)' }}>*</span>
          </label>
          <input
            id="equipo-nombre"
            className="form-input"
            style={{ borderColor: errors.name ? 'var(--clr-danger)' : undefined }}
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: '' })) }}
            placeholder="Ej: Laptop Dell Inspiron 15 / iPhone 13"
          />
          {errors.name && <span className="form-error">⚠ {errors.name}</span>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="equipo-desc">Descripción del Problema Reportado</label>
        <textarea
          id="equipo-desc"
          className="form-textarea"
          value={description}
          onChange={e => setDesc(e.target.value)}
          placeholder="Describe el problema que reporta el cliente..."
          rows={3}
        />
      </div>

      {/* Sección: Asignación */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: 'var(--clr-text-muted)',
        textTransform: 'uppercase', letterSpacing: 1,
        borderBottom: '1px solid var(--clr-border)', paddingBottom: 'var(--spacing-sm)'
      }}>
        👤 Asignación y Prioridad
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="equipo-cliente">
            Cliente <span style={{ color: 'var(--clr-danger)' }}>*</span>
          </label>
          <select
            id="equipo-cliente"
            className="form-select"
            style={{ borderColor: errors.clienteId ? 'var(--clr-danger)' : undefined }}
            value={clienteId}
            onChange={e => { setClienteId(e.target.value); setErrors(p => ({ ...p, clienteId: '' })) }}
          >
            <option value="">— Seleccionar cliente —</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.clienteId && <span className="form-error">⚠ {errors.clienteId}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="equipo-prioridad">Prioridad</label>
          <select
            id="equipo-prioridad"
            className="form-select"
            value={prioridad}
            onChange={e => setPrioridad(e.target.value)}
          >
            {PRIORIDADES.map(p => <option key={p} value={p}>{p === 'Alta' ? '🔴 Alta' : p === 'Media' ? '🟡 Media' : '🟢 Baja'}</option>)}
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="equipo-estado">Estado Inicial</label>
          <select
            id="equipo-estado"
            className="form-select"
            value={estado}
            onChange={e => setEstado(e.target.value)}
          >
            {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="equipo-fecha">Fecha de Ingreso</label>
          <input
            id="equipo-fecha"
            className="form-input"
            type="date"
            value={fechaIngreso}
            onChange={e => setFecha(e.target.value)}
          />
        </div>
      </div>

      {/* Botones */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'flex-end', marginTop: 'var(--spacing-sm)' }}>
        <button
          type="button"
          id="equipo-nuevo-cancelar"
          className="btn btn-outline"
          onClick={handleClose}
        >
          Cancelar
        </button>
        <button
          type="submit"
          id="equipo-nuevo-guardar"
          className="btn btn-accent"
          disabled={saving || success}
        >
          {saving ? '⏳ Guardando...' : '🔧 Registrar Equipo'}
        </button>
      </div>
    </form>
  )
}
