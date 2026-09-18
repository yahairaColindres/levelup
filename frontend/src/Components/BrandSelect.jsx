import React, { useState, useEffect, useRef } from 'react'
import { UrlBrands } from '../Utils/Url'

/**
 * Combobox enriquecido para selección de Marca
 * Muestra el logotipo en miniatura y el nombre tanto en la selección
 * como en el listado desplegable.
 */
export default function BrandSelect ({ value, onChange, placeholder = 'Seleccionar Marca...', required = false, id = 'brand-select' }) {
  const [brands, setBrands] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef(null)

  useEffect(() => {
    fetch(UrlBrands())
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setBrands(data)
      })
      .catch(err => console.error('Error cargando marcas:', err))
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

  const selectedBrand = brands.find(b => String(b.id) === String(value))

  const filteredBrands = brands.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleSelect = (brandId) => {
    onChange(brandId)
    setIsOpen(false)
    setSearch('')
  }

  return (
    <div className="brand-select-container" ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      {/* Botón selector principal */}
      <button
        type="button"
        id={id}
        onClick={() => setIsOpen(!isOpen)}
        className="brand-select-trigger form-control"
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
          {selectedBrand ? (
            <>
              {selectedBrand.logo ? (
                <img
                  src={selectedBrand.logo}
                  alt={selectedBrand.name}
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
                  background: 'var(--primary-color, #0284c7)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '12px',
                  flexShrink: 0
                }}>
                  {selectedBrand.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {selectedBrand.name}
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

      {/* Menú desplegable */}
      {isOpen && (
        <div
          className="brand-select-dropdown"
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
          {/* Campo de búsqueda interna si hay más de 4 marcas */}
          {brands.length > 4 && (
            <div style={{ padding: '4px 4px 8px 4px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar marca..."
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

          {/* Opción para limpiar selección */}
          <div
            onClick={() => handleSelect('')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 10px',
              borderRadius: '6px',
              cursor: 'pointer',
              color: 'var(--text-muted, #94a3b8)',
              fontSize: '13px',
              transition: 'background 0.15s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize: '16px' }}>🚫</span>
            <span>Ninguna / Sin marca</span>
          </div>

          {/* Listado de marcas */}
          {filteredBrands.map(b => {
            const isSelected = String(b.id) === String(value)
            return (
              <div
                key={b.id}
                onClick={() => handleSelect(b.id)}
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
                  {b.logo ? (
                    <img
                      src={b.logo}
                      alt={b.name}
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
                      background: isSelected ? '#0284c7' : '#475569',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      fontSize: '12px',
                      flexShrink: 0
                    }}>
                      {b.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span style={{ fontWeight: isSelected ? 600 : 400, fontSize: '14px' }}>
                    {b.name}
                  </span>
                </div>
                {isSelected && <span style={{ color: '#38bdf8', fontSize: '14px' }}>✓</span>}
              </div>
            )
          })}

          {filteredBrands.length === 0 && (
            <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
              No se encontraron marcas
            </div>
          )}
        </div>
      )}
    </div>
  )
}
