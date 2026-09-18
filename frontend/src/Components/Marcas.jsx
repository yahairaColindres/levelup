import React, { useState, useEffect } from 'react'
import { UrlBrands } from '../Utils/Url'

const API_BRANDS = UrlBrands()

export default function Marcas () {
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingBrand, setEditingBrand] = useState(null)

  // Form states
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [logo, setLogo] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchBrands = () => {
    setLoading(true)
    fetch(API_BRANDS)
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setBrands(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error al cargar marcas:', err)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchBrands()
  }, [])

  const openNewModal = () => {
    setEditingBrand(null)
    setName('')
    setDescription('')
    setLogo('')
    setError('')
    setShowModal(true)
  }

  const openEditModal = (brand) => {
    setEditingBrand(brand)
    setName(brand.name || '')
    setDescription(brand.description || '')
    setLogo(brand.logo || '')
    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingBrand(null)
    setError('')
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return

    // Limitar tamaño a 5MB
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen es demasiado pesada (máximo 5MB)')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setLogo(event.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('El nombre de la marca es obligatorio')
      return
    }

    setSaving(true)
    setError('')

    try {
      const url = editingBrand ? `${API_BRANDS}/${editingBrand.id}` : API_BRANDS
      const method = editingBrand ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          logo: logo || null
        })
      })

      const data = await res.json()
      if (res.ok) {
        closeModal()
        fetchBrands()
      } else {
        setError(data.error || 'Error al guardar la marca')
      }
    } catch {
      setError('Error de conexión con el servidor')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id, name, eqCount) => {
    const confirmMsg = eqCount > 0
      ? `La marca "${name}" tiene ${eqCount} equipo(s) asociado(s). ¿Deseas desactivarla?`
      : `¿Estás seguro de eliminar la marca "${name}"?`

    if (!window.confirm(confirmMsg)) return

    try {
      const res = await fetch(`${API_BRANDS}/${id}`, { method: 'DELETE' })
      if (res.ok) {
        fetchBrands()
      } else {
        alert('No se pudo eliminar la marca')
      }
    } catch {
      alert('Error de conexión al eliminar marca')
    }
  }

  const filtered = brands.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    (b.description && b.description.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="marcas-page" style={{ padding: 'var(--spacing-lg)', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* ─── ENCABEZADO ─────────────────────────────────── */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>🏷️</span> Marcas de Equipos
          </h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted, #94a3b8)', fontSize: '0.9rem' }}>
            Catálogo y logotipos para identificación visual de dispositivos en taller
          </p>
        </div>

        <button
          id="btn-nueva-marca"
          className="btn btn-primary"
          onClick={openNewModal}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            fontWeight: 600,
            borderRadius: '8px'
          }}
        >
          <span>➕</span> Nueva Marca
        </button>
      </div>

      {/* ─── FILTROS Y CONTADOR ──────────────────────────── */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '20px'
      }}>
        <div style={{ position: 'relative', minWidth: '260px', flex: '1 1 300px' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.6 }}>🔍</span>
          <input
            type="text"
            placeholder="Buscar por nombre o descripción..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 38px',
              background: 'var(--bg-card, #1a1f2c)',
              border: '1px solid var(--border-color, #333d52)',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '14px'
            }}
          />
        </div>

        <div style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.9rem', fontWeight: 500 }}>
          {filtered.length} {filtered.length === 1 ? 'marca encontrada' : 'marcas encontradas'}
        </div>
      </div>

      {/* ─── LISTADO DE TARJETAS DE MARCA ────────────────── */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
          <div style={{ fontSize: '32px', animation: 'spin 1s linear infinite' }}>⏳</div>
          <p style={{ marginTop: '12px' }}>Cargando catálogo de marcas...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: 'var(--bg-card, #1a1f2c)',
          borderRadius: '12px',
          border: '1px dashed var(--border-color, #333d52)'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🏷️</div>
          <h3 style={{ margin: '0 0 8px', color: '#fff' }}>No se encontraron marcas</h3>
          <p style={{ color: '#94a3b8', margin: '0 0 20px' }}>
            {search ? 'Intenta con otro término de búsqueda' : 'Registra tu primera marca con su logotipo'}
          </p>
          <button className="btn btn-primary" onClick={openNewModal}>
            ➕ Registrar Marca
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {filtered.map(brand => (
            <div
              key={brand.id}
              className="brand-card"
              style={{
                background: 'var(--bg-card, #1a1f2c)',
                border: '1px solid var(--border-color, #333d52)',
                borderRadius: '12px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--primary-color, #0284c7)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--border-color, #333d52)'
                e.currentTarget.style.transform = 'none'
              }}
            >
              {/* Header con Logo y Badge */}
              <div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '16px'
                }}>
                  {/* Contenedor del Logo */}
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '12px',
                    background: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    overflow: 'hidden'
                  }}>
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '22px',
                        borderRadius: '8px'
                      }}>
                        {brand.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Badge de Equipos */}
                  <div style={{
                    padding: '4px 10px',
                    borderRadius: '20px',
                    background: brand.equipmentCount > 0 ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    color: brand.equipmentCount > 0 ? '#38bdf8' : 'var(--text-muted, #94a3b8)',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <span>🔧</span>
                    <span>{brand.equipmentCount || 0} {brand.equipmentCount === 1 ? 'equipo' : 'equipos'}</span>
                  </div>
                </div>

                {/* Nombre y Descripción */}
                <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: 600, color: '#fff' }}>
                  {brand.name}
                </h3>
                <p style={{
                  margin: 0,
                  fontSize: '0.875rem',
                  color: 'var(--text-muted, #94a3b8)',
                  lineHeight: '1.4',
                  minHeight: '2.8em',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {brand.description || 'Sin descripción'}
                </p>
              </div>

              {/* Botones de Acción */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '18px',
                paddingTop: '14px',
                borderTop: '1px solid rgba(255,255,255,0.06)'
              }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => openEditModal(brand)}
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px' }}
                >
                  ✏️ Editar
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleDelete(brand.id, brand.name, brand.equipmentCount)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '6px 12px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: '#ef4444',
                    border: '1px solid rgba(239, 68, 68, 0.2)'
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── MODAL NUEVA / EDITAR MARCA ─────────────────── */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1100,
          padding: '16px'
        }}>
          <div style={{
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '480px',
            padding: '24px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
            position: 'relative'
          }}>
            {/* Header del Modal */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 700, color: '#fff' }}>
                {editingBrand ? '✏️ Editar Marca' : '🏷️ Nueva Marca'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '20px',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="alert alert-error" style={{ marginBottom: '16px', padding: '10px 14px', borderRadius: '8px' }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Nombre */}
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 500 }}>
                  Nombre de la Marca <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ej. HP, Dell, Apple, Samsung..."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-input, #0f172a)',
                    border: '1px solid var(--border-color, #333d52)',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                  autoFocus
                />
              </div>

              {/* Descripción */}
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 500 }}>
                  Descripción / Categoría de equipos
                </label>
                <input
                  type="text"
                  placeholder="Ej. Laptops, impresoras, servidores, smartphones..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'var(--bg-input, #0f172a)',
                    border: '1px solid var(--border-color, #333d52)',
                    color: '#fff',
                    fontSize: '14px'
                  }}
                />
              </div>

              {/* Subida de Logotipo */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
                  Logotipo Oficial de la Marca
                </label>
                
                {logo ? (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '12px',
                    background: 'var(--bg-input, #0f172a)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color, #333d52)'
                  }}>
                    <div style={{
                      width: '64px',
                      height: '64px',
                      background: '#fff',
                      borderRadius: '8px',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <img
                        src={logo}
                        alt="Logo preview"
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: '#10b981', fontWeight: 600 }}>
                        ✓ Logotipo cargado
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <label
                          className="btn btn-outline btn-sm"
                          style={{ cursor: 'pointer', padding: '4px 10px', fontSize: '12px' }}
                        >
                          Cambiar
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            style={{ display: 'none' }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setLogo('')}
                          className="btn btn-sm"
                          style={{
                            padding: '4px 10px',
                            fontSize: '12px',
                            background: 'rgba(239, 68, 68, 0.1)',
                            color: '#ef4444',
                            border: '1px solid rgba(239, 68, 68, 0.2)'
                          }}
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <label style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '24px',
                    borderRadius: '10px',
                    border: '2px dashed var(--border-color, #333d52)',
                    background: 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s, background 0.2s'
                  }}>
                    <span style={{ fontSize: '32px' }}>📷</span>
                    <div style={{ textAlign: 'center' }}>
                      <span style={{ fontWeight: 600, color: 'var(--primary-color, #0284c7)' }}>
                        Haz clic para subir el logotipo
                      </span>
                      <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8' }}>
                        PNG, JPG o WebP con fondo transparente o blanco
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}
              </div>

              {/* Botones */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  {saving ? 'Guardando...' : editingBrand ? 'Actualizar Marca' : 'Guardar Marca'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
