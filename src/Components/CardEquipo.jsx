import React, { useState } from 'react'
import EquipoDetalle from './EquipoDetalle'

const prioridadConfig = {
  Alta:  { cls: 'badge-priority-high',   emoji: '🔴' },
  Media: { cls: 'badge-priority-medium', emoji: '🟡' },
  Baja:  { cls: 'badge-priority-low',    emoji: '🟢' }
}

const estadoConfig = {
  'Recibido':       { cls: 'badge-estado-recibido',    emoji: '📥' },
  'En diagnóstico': { cls: 'badge-estado-diagnostico', emoji: '🔬' },
  'En reparación':  { cls: 'badge-estado-reparacion',  emoji: '🔧' },
  'Listo':          { cls: 'badge-estado-listo',       emoji: '✅' },
  'Entregado':      { cls: 'badge-estado-entregado',   emoji: '📦' }
}

const TIPO_ICON = {
  laptop:    '💻',
  celular:   '📱',
  tablet:    '📱',
  television:'📺',
  tv:        '📺',
  impresora: '🖨️',
  consola:   '🎮',
  default:   '🔌'
}

function getEquipoIcon (tipo) {
  if (!tipo) return TIPO_ICON.default
  const t = tipo.toLowerCase()
  for (const key of Object.keys(TIPO_ICON)) {
    if (t.includes(key)) return TIPO_ICON[key]
  }
  return TIPO_ICON.default
}

export default function CardEquipo ({ info }) {
  const [open, setOpen] = useState(false)
  const { name, priority, estado, EquipmentType } = info
  const tipoNombre = EquipmentType?.name || info.type || ''
  const prioridad = priority || 'Media'
  const estadoActual = estado || 'Recibido'

  const priorConf = prioridadConfig[prioridad] || prioridadConfig.Media
  const estadConf = estadoConfig[estadoActual] || estadoConfig.Recibido

  return (
    <>
      <div
        className="item-card"
        onClick={() => setOpen(true)}
        style={{ cursor: 'pointer' }}
      >
        {/* Imagen / icono */}
        <div className="item-card-media" style={{
          background: 'linear-gradient(135deg, #1a2540, #0f1726)',
          fontSize: 56
        }}>
          {getEquipoIcon(tipoNombre)}
        </div>

        {/* Info */}
        <div className="item-card-body">
          {/* Nombre y tipo */}
          <div className="item-card-name">{name || 'Equipo sin nombre'}</div>
          {tipoNombre && (
            <div className="item-card-meta">{tipoNombre}</div>
          )}

          {/* Cliente */}
          {info.Costumer && (
            <div style={{ fontSize: 12, color: 'var(--clr-text-secondary)', marginTop: 4 }}>
              👤 {info.Costumer.name}
            </div>
          )}

          {/* Badges */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
            <span className={`badge ${priorConf.cls}`}>
              <span className="badge-dot" />
              {priorConf.emoji} {prioridad}
            </span>
            <span className={`badge ${estadConf.cls}`}>
              {estadConf.emoji} {estadoActual}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="item-card-footer">
          <span style={{ fontSize: 11, color: 'var(--clr-text-muted)' }}>
            {info.createdAt
              ? new Date(info.createdAt).toLocaleDateString('es-HN')
              : 'Fecha desconocida'}
          </span>
          <button
            id={`btn-detalle-equipo-${info.id || name}`}
            className="btn btn-outline btn-sm"
            onClick={e => { e.stopPropagation(); setOpen(true) }}
          >
            Ver →
          </button>
        </div>
      </div>

      {/* Modal detalle */}
      {open && (
        <div
          className="modal-overlay"
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="modal-container modal-lg">
            <div className="modal-header">
              <h2>🔧 Detalle del Equipo</h2>
              <button
                id="close-detalle-equipo"
                className="modal-close-btn"
                onClick={() => setOpen(false)}
              >✕</button>
            </div>
            <div className="modal-body">
              <EquipoDetalle info={info} handleClose={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
