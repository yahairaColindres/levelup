import React, { useState, useEffect } from 'react'
import { UrlCustomer, UrlEquipment, UrlEquipmentType } from '../Utils/Url'
import DiagnosticoNuevo from './DiagosticoNuevo'
import BrandSelect from './BrandSelect'
import EquipmentTypeSelect from './EquipmentTypeSelect'

const URL_EQUIPOS      = UrlEquipment()
const URL_TIPO_EQUIPOS = UrlEquipmentType()

const PRIORIDADES = ['Alta', 'Media', 'Baja']
const ESTADOS     = ['Recibido', 'En diagnóstico', 'En reparación', 'Listo', 'Entregado']

const TIPO_ICON = {
  laptop: '💻', portatil: '💻',
  celular: '📱', movil: '📱', smartphone: '📱', tablet: '📱', ipad: '📱',
  televisor: '📺', television: '📺', tv: '📺', pantalla: '📺', monitor: '🖥️',
  impresora: '🖨️', scanner: '🖨️',
  consola: '🎮', playstation: '🎮', xbox: '🎮', nintendo: '🎮',
  pc: '🖥️', computadora: '🖥️', escritorio: '🖥️', cpu: '🖥️',
  audio: '🔊', sonido: '🔊', parlante: '🔊', bocina: '🔊',
  camara: '📷', default: '🔌'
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
  const [brandId, setBrandId]     = useState('')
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
  const [photo, setPhoto]         = useState('')

  const handlePhotoUpload = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      setPhoto(event.target.result)
    }
    reader.readAsDataURL(file)
  }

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
          brandId: brandId || undefined,
          costumerId: clienteId || undefined,
          admissionDate: fechaIngreso,
          photo: photo || undefined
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

      {/* Selección de Tipo y Marca con logotipo/dibujo dentro del combobox */}
      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        {/* Selector de Tipo con dibujo DENTRO del combobox */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="equipo-tipo-select">
            🔧 Tipo de Dispositivo <span style={{ fontSize: '11px', color: '#94a3b8' }}>(con imagen)</span>
          </label>
          <EquipmentTypeSelect
            id="equipo-tipo-select"
            value={tipoId}
            onChange={setTipoId}
            placeholder="Seleccionar Tipo..."
          />
        </div>

        {/* Selector de Marca con logotipo DENTRO del combobox */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="brand-select">
            🏷️ Marca del Equipo <span style={{ fontSize: '11px', color: '#94a3b8' }}>(con logotipo)</span>
          </label>
          <BrandSelect
            id="brand-select"
            value={brandId}
            onChange={setBrandId}
            placeholder="Seleccionar Marca (HP, Dell, Apple...)"
          />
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

      {/* Campo: Foto del Equipo */}
      <div className="form-group">
        <label className="form-label" htmlFor="equipo-foto">📸 Foto del Equipo (Opcional)</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            padding: '10px 16px', borderRadius: '8px', border: '1px dashed var(--clr-primary, #6366f1)',
            background: 'rgba(99, 102, 241, 0.08)', cursor: 'pointer', fontWeight: 600,
            fontSize: '14px', color: 'var(--clr-primary, #6366f1)'
          }}>
            <span>📷 Seleccionar o Tomar Foto</span>
            <input
              id="equipo-foto"
              type="file"
              accept="image/*"
              capture="environment"
              style={{ display: 'none' }}
              onChange={handlePhotoUpload}
            />
          </label>

          {photo && (
            <div style={{
              position: 'relative', width: '100%', maxHeight: 180, borderRadius: 8,
              overflow: 'hidden', border: '1px solid var(--clr-border, #334155)', textAlign: 'center',
              backgroundColor: '#0f172a'
            }}>
              <img
                src={photo}
                alt="Vista previa del equipo"
                style={{ width: '100%', maxHeight: 180, objectFit: 'contain' }}
              />
              <button
                type="button"
                onClick={() => setPhoto('')}
                style={{
                  position: 'absolute', top: 8, right: 8, background: 'rgba(239, 68, 68, 0.9)',
                  color: '#fff', border: 'none', borderRadius: '50%', width: 28, height: 28,
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 'bold', fontSize: 14
                }}
                title="Eliminar foto"
              >
                ✕
              </button>
            </div>
          )}
        </div>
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
