import React, { useState, useEffect, useRef } from 'react'
import { UrlCustomer, UrlByCategory, UrlUploadClient } from '../Utils/Url'

const BACKEND = 'http://localhost:3001'

function formatPhone (value = '') {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 4) return digits
  return digits.slice(0, 4) + '-' + digits.slice(4)
}

export default function ClienteDetalle ({ clientes, handleClose }) {
  const { id } = clientes
  const fileRef = useRef()

  const [name, setName]               = useState(clientes.name || '')
  const [phone, setPhone]             = useState(formatPhone(clientes.phone || ''))
  const [adress, setAdress]           = useState(clientes.adress || '')
  const [email, setEmail]             = useState(clientes.email || '')
  const [categorias, setCategorias]   = useState([])
  const [categoriaId, setCatId]       = useState(clientes.CategoryCostumer?.id || clientes.selectedItem || 1)
  const [photoFile, setPhotoFile]     = useState(null)
  const [photoPreview, setPhotoPrev]  = useState(clientes.photo_url ? `${BACKEND}${clientes.photo_url}` : null)
  const [saving, setSaving]           = useState(false)
  const [error, setError]             = useState('')
  const [success, setSuccess]         = useState(false)
  const [errors, setErrors]           = useState({})

  const urlCustomer = `${UrlCustomer()}/${id}`

  // Cargar categorías disponibles
  useEffect(() => {
    fetch(UrlByCategory())
      .then(r => r.json())
      .then(data => {
        const lista = Array.isArray(data) ? data : []
        setCategorias(lista)
      })
      .catch(() => {})
  }, [])

  const handleFotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setPhotoFile(file)
    const reader = new FileReader()
    reader.onload = ev => setPhotoPrev(ev.target.result)
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const errs = {}
    if (!name.trim())  errs.name  = 'El nombre es requerido'
    if (!phone.trim()) errs.phone = 'El teléfono es requerido'
    if (email && !/\S+@\S+\.\S+/.test(email)) errs.email = 'Correo no válido'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    setError('')
    try {
      // 1. Actualizar cliente
      const response = await fetch(urlCustomer, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          adress,
          email: email || undefined,
          selectedItem: categoriaId
        })
      })
      const data = await response.json()
      if (!response.ok) {
        setError(data.message || 'Error al actualizar el cliente')
        setSaving(false)
        return
      }

      // 2. Subir nueva foto si se seleccionó una
      if (photoFile) {
        const fd = new FormData()
        fd.append('photo', photoFile)
        fd.append('clientId', id)
        await fetch(UrlUploadClient(), { method: 'POST', body: fd }).catch(() => {})
      }

      setSuccess(true)
      setTimeout(() => handleClose(), 1200)
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setSaving(false)
    }
  }

  const initials = (name || '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
      {/* ── Encabezado Avatar / Foto ── */}
      <div style={{ display: 'flex', gap: 'var(--spacing-lg)', alignItems: 'center' }}>
        <div
          onClick={() => fileRef.current.click()}
          style={{
            width: 80, height: 80, borderRadius: '50%', flexShrink: 0,
            background: photoPreview ? 'transparent' : 'linear-gradient(135deg, var(--clr-primary), var(--clr-accent))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 700, color: 'white',
            fontFamily: 'var(--font-display)',
            overflow: 'hidden',
            border: `3px dashed ${photoPreview ? 'var(--clr-primary)' : 'var(--clr-border)'}`,
            cursor: 'pointer',
            position: 'relative'
          }}
          title="Haz clic para cambiar foto"
        >
          {photoPreview
            ? <img src={photoPreview} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : initials}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h3 style={{
              fontFamily: 'var(--font-display)', fontSize: 18,
              fontWeight: 700, color: 'var(--clr-text-primary)'
            }}>{name || 'Cliente'}</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fileRef.current.click()}
              style={{ fontSize: 11, padding: '3px 10px' }}
            >
              📷 Cambiar foto
            </button>
          </div>
          <div style={{ fontSize: 12, color: 'var(--clr-text-muted)', marginTop: 4, fontFamily: 'monospace' }}>
            CLI-{String(id).padStart(6, '0')}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFotoChange}
          />
        </div>
      </div>

      {/* Alertas */}
      {success && (
        <div className="alert alert-success">
          ✅ Cliente actualizado correctamente
        </div>
      )}
      {error && (
        <div className="alert alert-danger">
          ⚠️ {error}
        </div>
      )}

      {/* Formulario */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Código de Cliente</label>
            <input
              className="form-input"
              type="text"
              value={`CLI-${String(id).padStart(6, '0')}`}
              readOnly
              style={{
                opacity: 0.6,
                cursor: 'not-allowed',
                background: 'var(--clr-bg-elevated)',
                fontFamily: 'monospace',
                letterSpacing: 2,
                fontWeight: 700,
                color: 'var(--clr-primary)'
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="detalle-nombre">
              Nombre Completo <span style={{ color: 'var(--clr-danger)' }}>*</span>
            </label>
            <input
              id="detalle-nombre"
              className="form-input"
              style={{ borderColor: errors.name ? 'var(--clr-danger)' : undefined }}
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: '' })) }}
              placeholder="Juan Pérez"
            />
            {errors.name && <span className="form-error">⚠ {errors.name}</span>}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="detalle-telefono">
              Teléfono <span style={{ color: 'var(--clr-danger)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>📱</span>
              <input
                id="detalle-telefono"
                className="form-input"
                style={{ paddingLeft: 36, borderColor: errors.phone ? 'var(--clr-danger)' : undefined }}
                type="tel"
                value={phone}
                maxLength={9}
                onChange={e => { setPhone(formatPhone(e.target.value)); setErrors(p => ({ ...p, phone: '' })) }}
                placeholder="9999-9999"
              />
            </div>
            {errors.phone && <span className="form-error">⚠ {errors.phone}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="detalle-email">
              Correo Electrónico <span style={{ fontSize: 11, color: 'var(--clr-text-muted)', fontWeight: 400 }}>(opcional)</span>
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>✉️</span>
              <input
                id="detalle-email"
                className="form-input"
                style={{ paddingLeft: 36, borderColor: errors.email ? 'var(--clr-danger)' : undefined }}
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })) }}
                placeholder="correo@ejemplo.com"
              />
            </div>
            {errors.email && <span className="form-error">⚠ {errors.email}</span>}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="detalle-direccion">Dirección</label>
          <input
            id="detalle-direccion"
            className="form-input"
            type="text"
            value={adress}
            onChange={e => setAdress(e.target.value)}
            placeholder="Colonia, Ciudad..."
          />
        </div>

        {/* ── Categoría como Botones ── */}
        <div className="form-group">
          <label className="form-label">Clasificación del Cliente</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            {categorias.map(cat => {
              const selected = String(categoriaId) === String(cat.id)
              const color = cat.color || '#3b82f6'
              return (
                <button
                  key={cat.id}
                  type="button"
                  id={`edit-cat-${cat.id}`}
                  onClick={() => setCatId(cat.id)}
                  style={{
                    padding: '7px 18px',
                    borderRadius: 'var(--radius-full)',
                    border: `2px solid ${color}`,
                    background: selected ? color : `${color}18`,
                    color: selected ? 'white' : color,
                    fontWeight: 700, fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    transform: selected ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: selected ? `0 4px 12px ${color}44` : 'none'
                  }}
                >
                  ● {cat.description}
                </button>
              )
            })}
          </div>
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'flex-end', marginTop: 'var(--spacing-sm)' }}>
          <button
            type="button"
            id="cliente-detalle-cancelar"
            className="btn btn-outline"
            onClick={handleClose}
          >
            Cancelar
          </button>
          <button
            type="submit"
            id="cliente-detalle-guardar"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? '⏳ Guardando...' : '💾 Actualizar Cliente'}
          </button>
        </div>
      </form>
    </div>
  )
}
