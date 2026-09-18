import React, { useState } from 'react'

const ESTADOS_TIMELINE = ['Recibido', 'En diagnóstico', 'En reparación', 'Listo', 'Entregado']
const PRIORIDADES = ['Alta', 'Media', 'Baja']

const prioridadConfig = {
  Alta:  { cls: 'badge-priority-high',   emoji: '🔴' },
  Media: { cls: 'badge-priority-medium', emoji: '🟡' },
  Baja:  { cls: 'badge-priority-low',    emoji: '🟢' }
}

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

export default function EquipoDetalle ({ info, handleClose }) {
  const {
    name, priority, estado, EquipmentType, Costumer,
    Diagnoses, createdAt, description
  } = info

  const tipoNombre = EquipmentType?.name || info.type || ''
  const [estadoActual, setEstadoActual] = useState(estado || 'Recibido')
  const [prioridad, setPrioridad] = useState(priority || 'Media')
  const [saving, setSaving] = useState(false)

  const stepIndex = ESTADOS_TIMELINE.indexOf(estadoActual)

  const handleSave = async () => {
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    setSaving(false)
    handleClose()
  }

  const priorConf = prioridadConfig[prioridad] || prioridadConfig.Media
  const fotoMostrar = info.photo || info.equipmentTypePhoto || EquipmentType?.photo

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>

      {/* Encabezado del equipo */}
      <div style={{
        display: 'flex', gap: 'var(--spacing-lg)', alignItems: 'flex-start'
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: 'var(--radius-lg)',
          background: 'linear-gradient(135deg, #1a2540, #0f1726)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 40, flexShrink: 0,
          border: '1px solid var(--clr-border)',
          overflow: 'hidden'
        }}>
          {fotoMostrar ? (
            <img
              src={fotoMostrar}
              alt={name || 'Equipo'}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            getEquipoIcon(tipoNombre)
          )}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontFamily: 'var(--font-display)', fontSize: 22,
            fontWeight: 700, color: 'var(--clr-text-primary)', marginBottom: 4
          }}>
            {name || 'Equipo'}
          </h3>
          {tipoNombre && (
            <div style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>{tipoNombre}</div>
          )}
          {Costumer && (
            <div style={{ fontSize: 13, color: 'var(--clr-text-secondary)', marginTop: 4 }}>
              👤 Cliente: <strong>{Costumer.name}</strong>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {(info.brandName || info.brandLogo) && (
              <span className="badge" style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px',
                fontSize: 12
              }}>
                {info.brandLogo ? (
                  <img
                    src={info.brandLogo}
                    alt=""
                    style={{ width: 16, height: 16, objectFit: 'contain', background: '#fff', borderRadius: 2, padding: 1 }}
                  />
                ) : '🏷️'}
                <span>{info.brandName}</span>
              </span>
            )}
            <span className={`badge ${priorConf.cls}`}>
              <span className="badge-dot" />
              {priorConf.emoji} {prioridad}
            </span>
          </div>
        </div>
      </div>

      {/* Timeline de estado */}
      <div className="card">
        <div className="card-header">
          <h3>📍 Progreso del Servicio</h3>
        </div>
        <div className="card-body">
          <div className="status-timeline">
            {ESTADOS_TIMELINE.map((step, i) => (
              <div
                key={step}
                className={`status-step${i < stepIndex ? ' completed' : ''}${i === stepIndex ? ' current' : ''}`}
                onClick={() => setEstadoActual(step)}
                style={{ cursor: 'pointer' }}
              >
                <div className="status-step-dot">
                  {i < stepIndex ? '✓' : i === stepIndex ? '●' : ''}
                </div>
                <div className="status-step-label">{step}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'var(--clr-text-muted)', textAlign: 'center', marginTop: 8 }}>
            Haz clic en un paso para actualizar el estado
          </p>
        </div>
      </div>

      {/* Detalle del equipo */}
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Estado actual</label>
          <select
            id="equipo-estado-select"
            className="form-select"
            value={estadoActual}
            onChange={e => setEstadoActual(e.target.value)}
          >
            {ESTADOS_TIMELINE.map(e => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Prioridad</label>
          <select
            id="equipo-prioridad-select"
            className="form-select"
            value={prioridad}
            onChange={e => setPrioridad(e.target.value)}
          >
            {PRIORIDADES.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Descripción del problema */}
      {description && (
        <div className="form-group">
          <label className="form-label">Descripción del Problema</label>
          <div style={{
            padding: 'var(--spacing-md)',
            background: 'var(--clr-bg-input)',
            border: '1px solid var(--clr-border)',
            borderRadius: 'var(--radius-md)',
            fontSize: 14, color: 'var(--clr-text-secondary)',
            lineHeight: 1.6
          }}>
            {description}
          </div>
        </div>
      )}

      {/* Diagnósticos relacionados */}
      {Diagnoses && Diagnoses.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3>🔬 Diagnósticos</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Descripción</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {Diagnoses.map((d, i) => (
                  <tr key={i}>
                    <td>{d.description || d.desc || '—'}</td>
                    <td>{d.createdAt ? new Date(d.createdAt).toLocaleDateString('es-HN') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Fecha de ingreso */}
      {createdAt && (
        <div style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>
          📅 Fecha de ingreso: {new Date(createdAt).toLocaleDateString('es-HN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      )}

      {/* Botones */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'flex-end' }}>
        <button
          id="equipo-detalle-cancelar"
          className="btn btn-outline"
          onClick={handleClose}
        >
          Cancelar
        </button>
        <button
          id="equipo-detalle-guardar"
          className="btn btn-primary"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? '⏳ Guardando...' : '💾 Guardar Cambios'}
        </button>
      </div>
    </div>
  )
}
