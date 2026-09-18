import React, { useState, useEffect, useRef } from 'react'
import { UrlEquipmentType } from '../Utils/Url'

// Dibujos vectoriales detallados en miniatura para cada tipo de equipo
const TipoDrawings = {
  laptop: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="4" width="18" height="11" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <rect x="5" y="6" width="14" height="7" rx="0.5" fill="#0284c7"/>
      <path d="M1 18.5C1 17.67 1.67 17 2.5 17H21.5C22.33 17 23 17.67 23 18.5V19C23 19.55 22.55 20 22 20H2C1.45 20 1 19.55 1 19V18.5Z" fill="#334155" stroke="#64748b" strokeWidth="1"/>
      <line x1="9.5" y1="18" x2="14.5" y2="18" stroke="#94a3b8" strokeWidth="1" strokeLinecap="round"/>
    </svg>
  ),
  celular: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="2" width="12" height="20" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2"/>
      <rect x="7.5" y="4" width="9" height="14" rx="1" fill="#0284c7"/>
      <circle cx="12" cy="19.5" r="1" fill="#94a3b8"/>
      <line x1="10" y1="3" x2="14" y2="3" stroke="#64748b" strokeWidth="1" strokeLinecap="round"/>
    </svg>
  ),
  tablet: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="2" width="16" height="20" rx="2.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <rect x="5.5" y="4" width="13" height="14" rx="1" fill="#0ea5e9"/>
      <circle cx="12" cy="19.5" r="1" fill="#94a3b8"/>
    </svg>
  ),
  television: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="3" width="20" height="14" rx="2" fill="#090d16" stroke="#38bdf8" strokeWidth="1.2"/>
      <rect x="4" y="5" width="16" height="10" rx="0.5" fill="#0284c7"/>
      <path d="M12 17V20M8 20H16" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  impresora: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="2" width="12" height="6" rx="1" fill="#475569" stroke="#94a3b8" strokeWidth="1"/>
      <rect x="3" y="7" width="18" height="10" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <circle cx="6" cy="10.5" r="1" fill="#22c55e"/>
      <rect x="6" y="14" width="12" height="7" rx="1" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1"/>
      <line x1="8" y1="16.5" x2="16" y2="16.5" stroke="#64748b" strokeWidth="1"/>
      <line x1="8" y1="18.5" x2="14" y2="18.5" stroke="#94a3b8" strokeWidth="1"/>
    </svg>
  ),
  consola: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="6" width="20" height="12" rx="4" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <circle cx="7" cy="12" r="2.5" fill="#0284c7"/>
      <circle cx="16.5" cy="10.5" r="1.2" fill="#ef4444"/>
      <circle cx="18.5" cy="12.5" r="1.2" fill="#22c55e"/>
      <circle cx="14.5" cy="12.5" r="1.2" fill="#3b82f6"/>
      <circle cx="16.5" cy="14.5" r="1.2" fill="#eab308"/>
    </svg>
  ),
  pc: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="3" width="14" height="11" rx="1.5" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <rect x="3.5" y="5" width="11" height="7" rx="0.5" fill="#0284c7"/>
      <path d="M9 14V17M6 17H12" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round"/>
      <rect x="17" y="5" width="5" height="14" rx="1" fill="#0f172a" stroke="#64748b" strokeWidth="1"/>
      <circle cx="19.5" cy="8" r="0.8" fill="#38bdf8"/>
      <line x1="18.5" y1="16" x2="20.5" y2="16" stroke="#94a3b8" strokeWidth="0.8"/>
    </svg>
  ),
  audio: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="2" width="14" height="20" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <circle cx="12" cy="7" r="2" fill="#38bdf8"/>
      <circle cx="12" cy="15" r="4" fill="#0284c7" stroke="#64748b" strokeWidth="1"/>
      <circle cx="12" cy="15" r="1.5" fill="#38bdf8"/>
    </svg>
  ),
  camara: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 7C2.9 7 2 7.9 2 9V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V9C22 7.9 21.1 7 20 7H17L15 4H9L7 7H4Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <circle cx="12" cy="13.5" r="4" fill="#0284c7" stroke="#94a3b8" strokeWidth="1"/>
      <circle cx="12" cy="13.5" r="1.8" fill="#0f172a"/>
    </svg>
  ),
  default: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="16" height="16" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2"/>
      <path d="M9 12H15M12 9V15" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}

function renderTipoDrawing (nombre) {
  if (!nombre) return TipoDrawings.default
  const n = nombre.toLowerCase()
  if (n.includes('laptop') || n.includes('portatil')) return TipoDrawings.laptop
  if (n.includes('celular') || n.includes('movil') || n.includes('smartphone')) return TipoDrawings.celular
  if (n.includes('tablet') || n.includes('ipad')) return TipoDrawings.tablet
  if (n.includes('televis') || n.includes('tv') || n.includes('pantalla')) return TipoDrawings.television
  if (n.includes('impres') || n.includes('scan')) return TipoDrawings.impresora
  if (n.includes('consol') || n.includes('play') || n.includes('xbox') || n.includes('nintendo')) return TipoDrawings.consola
  if (n.includes('pc') || n.includes('escritorio') || n.includes('computad')) return TipoDrawings.pc
  if (n.includes('audio') || n.includes('parlant') || n.includes('bocin') || n.includes('sonido')) return TipoDrawings.audio
  if (n.includes('camar')) return TipoDrawings.camara
  return TipoDrawings.default
}

/**
 * Combobox enriquecido para Tipo de Equipo
 * Muestra el dibujo real en miniatura DENTRO del selector y en cada opción del listado.
 */
export default function EquipmentTypeSelect ({ value, onChange, placeholder = 'Seleccionar Tipo...', id = 'equipment-type-select' }) {
  const [types, setTypes] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef(null)

  useEffect(() => {
    fetch(UrlEquipmentType())
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setTypes(data)
      })
      .catch(err => console.error('Error cargando tipos:', err))
  }, [])

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedType = types.find(t => String(t.id) === String(value))

  const filteredTypes = types.filter(t =>
    (t.name && t.name.toLowerCase().includes(search.toLowerCase())) ||
    (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
  )

  const handleSelect = (typeId) => {
    onChange(typeId)
    setIsOpen(false)
    setSearch('')
  }

  return (
    <div className="equipment-type-select-container" ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      {/* Botón selector principal con dibujo dentro */}
      <button
        type="button"
        id={id}
        onClick={() => setIsOpen(!isOpen)}
        className="form-control"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          padding: '8px 12px',
          background: 'var(--bg-input, #1e2230)',
          border: '1px solid var(--border-color, #333d52)',
          borderRadius: '8px',
          color: 'var(--text-primary, #ffffff)',
          cursor: 'pointer',
          textAlign: 'left',
          minHeight: '44px',
          transition: 'border-color 0.2s, box-shadow 0.2s'
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
          {selectedType ? (
            <>
              {selectedType.photo ? (
                <img
                  src={selectedType.photo}
                  alt={selectedType.name}
                  style={{
                    width: '26px',
                    height: '26px',
                    objectFit: 'contain',
                    borderRadius: '4px',
                    background: '#ffffff',
                    padding: '2px',
                    flexShrink: 0
                  }}
                />
              ) : (
                <div style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '4px',
                  background: 'rgba(56, 189, 248, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {renderTipoDrawing(selectedType.name)}
                </div>
              )}
              <span style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {selectedType.name || selectedType.description}
              </span>
            </>
          ) : (
            <span style={{ color: 'var(--text-muted, #94a3b8)' }}>{placeholder}</span>
          )}
        </div>
        <span style={{ fontSize: '12px', opacity: 0.7, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          ▼
        </span>
      </button>

      {/* Menú desplegable con los dibujos de cada tipo */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 1050,
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
            maxHeight: '260px',
            overflowY: 'auto',
            padding: '6px'
          }}
        >
          {types.length > 4 && (
            <div style={{ padding: '4px 4px 8px 4px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar tipo de equipo..."
                autoFocus
                onClick={e => e.stopPropagation()}
                style={{
                  width: '100%',
                  padding: '6px 10px',
                  fontSize: '13px',
                  background: 'var(--bg-input, #0f172a)',
                  border: '1px solid var(--border-color, #333d52)',
                  borderRadius: '6px',
                  color: '#fff',
                  outline: 'none'
                }}
              />
            </div>
          )}

          {filteredTypes.map(t => {
            const isSelected = String(t.id) === String(value)
            return (
              <div
                key={t.id}
                onClick={() => handleSelect(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '8px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  background: isSelected ? 'rgba(2, 132, 199, 0.2)' : 'transparent',
                  color: isSelected ? '#38bdf8' : 'var(--text-primary, #ffffff)',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={e => {
                  if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'
                }}
                onMouseLeave={e => {
                  if (!isSelected) e.currentTarget.style.background = 'transparent'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {t.photo ? (
                    <img
                      src={t.photo}
                      alt={t.name}
                      style={{
                        width: '26px',
                        height: '26px',
                        objectFit: 'contain',
                        borderRadius: '4px',
                        background: '#ffffff',
                        padding: '2px',
                        flexShrink: 0
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '4px',
                      background: 'rgba(56, 189, 248, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {renderTipoDrawing(t.name)}
                    </div>
                  )}
                  <span style={{ fontWeight: isSelected ? 600 : 400, fontSize: '14px' }}>
                    {t.name || t.description}
                  </span>
                </div>
                {isSelected && <span style={{ color: '#38bdf8', fontSize: '14px' }}>✓</span>}
              </div>
            )
          })}

          {filteredTypes.length === 0 && (
            <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
              No se encontraron tipos
            </div>
          )}
        </div>
      )}
    </div>
  )
}
