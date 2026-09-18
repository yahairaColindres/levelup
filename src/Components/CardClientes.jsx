import React, { useState } from 'react'
import ClienteDetalle from './ClienteDetalle'

const catConfig = {
  VIP:     { cls: 'badge-cat-vip',     emoji: '⭐' },
  Regular: { cls: 'badge-cat-regular', emoji: '👤' },
  Nuevo:   { cls: 'badge-cat-nuevo',   emoji: '🆕' }
}

export default function CardClientes ({ clientes }) {
  const [open, setOpen] = useState(false)
  const { name, photo, CategoryCostumer } = clientes
  const categoria = CategoryCostumer?.name || 'Nuevo'
  const catStyle = catConfig[categoria] || catConfig.Nuevo

  const initials = (name || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()

  return (
    <>
      <div
        className="item-card"
        onClick={() => setOpen(true)}
        style={{ cursor: 'pointer' }}
      >
        {/* Imagen / avatar */}
        <div className="item-card-media">
          {photo ? (
            <img
              src={photo}
              alt={name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{
              width: '100%', height: '100%',
              background: 'linear-gradient(135deg, #1e3a5f, #1a2740)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{
                width: 60, height: 60, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--clr-primary), var(--clr-accent))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, fontWeight: 700, color: 'white',
                fontFamily: 'var(--font-display)'
              }}>
                {initials}
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="item-card-body">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <div className="item-card-name">{name || 'Sin nombre'}</div>
            <span className={`badge ${catStyle.cls}`}>
              {catStyle.emoji} {categoria}
            </span>
          </div>
          <div className="item-card-meta">
            {clientes.phone || clientes.tel || clientes.email || '—'}
          </div>
        </div>

        {/* Footer */}
        <div className="item-card-footer">
          <span style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>
            {clientes.address || 'Sin dirección'}
          </span>
          <button
            id={`btn-detalle-cliente-${clientes.id || name}`}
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
              <h2>👤 Detalle del Cliente</h2>
              <button
                id="close-detalle-cliente"
                className="modal-close-btn"
                onClick={() => setOpen(false)}
              >✕</button>
            </div>
            <div className="modal-body">
              <ClienteDetalle clientes={clientes} handleClose={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
