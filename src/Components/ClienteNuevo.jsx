import React, { useState, useEffect, useRef } from 'react'
import { UrlCustomer, UrlByCategory, UrlUploadClient } from '../Utils/Url'

// ── Formato de teléfono Honduras (9999-9999) ────────────────
function formatPhone (value) {
  const digits = value.replace(/\D/g, '').slice(0, 8)
  if (digits.length <= 4) return digits
  return digits.slice(0, 4) + '-' + digits.slice(4)
}

// ── Toast de éxito ──────────────────────────────────────────
function SuccessToast ({ name, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div style={{
      position: 'fixed', bottom: 32, right: 32, zIndex: 9999,
      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
      color: 'white', borderRadius: 16,
      padding: '16px 24px',
      boxShadow: '0 8px 32px rgba(34,197,94,0.4)',
      display: 'flex', alignItems: 'center', gap: 12,
      animation: 'slideInRight 0.4s cubic-bezier(0.34,1.56,0.64,1)',
      maxWidth: 320
    }}>
      <span style={{ fontSize: 28 }}>✅</span>
      <div>
        <div style={{ fontWeight: 700, fontSize: 15 }}>¡Cliente registrado!</div>
        <div style={{ fontSize: 13, opacity: 0.9 }}>{name} ha sido agregado correctamente.</div>
      </div>
      <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: 18, marginLeft: 4 }}>✕</button>
    </div>
  )
}

// ── Componente principal ─────────────────────────────────────
export default function ClienteNuevo ({ handleClose }) {
  const urlCustomer = UrlCustomer()
  const fileRef     = useRef()

  const [name, setName]           = useState('')
  const [phone, setPhone]         = useState('')
  const [adress, setAdress]       = useState('')
  const [email, setEmail]         = useState('')
  const [categorias, setCategorias] = useState([])
  const [categoriaId, setCatId]   = useState(null)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPrev] = useState(null)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [successName, setSucc]    = useState(null)
  const [errors, setErrors]       = useState({})
  const [codigoPreview]           = useState(`CLI-${String(Date.now()).slice(-6)}`)

  // Cargar categorías
  useEffect(() => {
    fetch(UrlByCategory())
      .then(r => r.json())
      .then(data => {
        const lista = Array.isArray(data) ? data : []
        setCategorias(lista)
        if (lista.length > 0) setCatId(lista[0].id)
      })
      .catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Preview de foto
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
    setSaving(true); setError('')
    try {
      // 1. Crear cliente
      const res = await fetch(urlCustomer, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, adress, email: email || undefined, selectedItem: categoriaId || 1 })
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message || 'Error al guardar'); setSaving(false); return }

      // 2. Subir foto si hay
      if (photoFile && data.id) {
        const fd = new FormData()
        fd.append('photo', photoFile)
        fd.append('clientId', data.id)
        await fetch(UrlUploadClient(), { method: 'POST', body: fd }).catch(() => {})
      }

      setSucc(name)
      setTimeout(() => { setSucc(null); handleClose() }, 3500)
    } catch { setError('No se pudo conectar con el servidor') }
    finally  { setSaving(false) }
  }

  const sectionLabel = (emoji, label) => (
    <div style={{
      padding: 'var(--spacing-sm) 0',
      fontFamily: 'var(--font-display)',
      fontSize: 12, fontWeight: 700,
      color: 'var(--clr-text-muted)',
      textTransform: 'uppercase', letterSpacing: 1,
      borderBottom: '1px solid var(--clr-border)',
      marginBottom: 'var(--spacing-sm)'
    }}>{emoji} {label}</div>
  )

  return (
    <>
      {successName && <SuccessToast name={successName} onClose={() => setSucc(null)} />}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
        {error && <div className="alert alert-danger">⚠️ {error}</div>}

        {/* ── Foto del cliente ── */}
        {sectionLabel('📷', 'Foto del Cliente')}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-lg)' }}>
          {/* Avatar preview */}
          <div
            onClick={() => fileRef.current.click()}
            style={{
              width: 90, height: 90, borderRadius: '50%',
              background: photoPreview ? 'transparent' : 'var(--clr-bg-elevated)',
              border: `3px dashed ${photoPreview ? 'var(--clr-primary)' : 'var(--clr-border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', overflow: 'hidden', flexShrink: 0,
              transition: 'border-color 0.2s',
              position: 'relative'
            }}
          >
            {photoPreview
              ? <img src={photoPreview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontSize: 28 }}>👤</span>
            }
            <div style={{
              position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: 0, transition: 'opacity 0.2s', borderRadius: '50%',
              fontSize: 20
            }} className="photo-overlay">📷</div>
          </div>
          <div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current.click()}>
              {photoPreview ? '🔄 Cambiar foto' : '📷 Subir foto'}
            </button>
            <div style={{ fontSize: 11, color: 'var(--clr-text-muted)', marginTop: 6 }}>
              JPG, PNG o GIF · Máx. 5MB
            </div>
            {photoPreview && (
              <button type="button" style={{ fontSize: 12, color: 'var(--clr-danger)', background: 'none', border: 'none', cursor: 'pointer', marginTop: 4 }}
                onClick={() => { setPhotoFile(null); setPhotoPrev(null) }}>
                ✕ Quitar foto
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFotoChange} id="foto-input" />
        </div>

        {/* ── Datos personales ── */}
        {sectionLabel('📋', 'Datos Personales')}

        {/* Código + Nombre */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Código de Cliente</label>
            <div style={{ position: 'relative' }}>
              <input className="form-input" type="text" value={codigoPreview} readOnly
                style={{ opacity: 0.6, cursor: 'not-allowed', fontFamily: 'monospace', letterSpacing: 2, fontWeight: 700, color: 'var(--clr-primary)', background: 'var(--clr-bg-elevated)' }} />
              <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 10, color: 'var(--clr-text-muted)', background: 'var(--clr-bg-elevated)', padding: '2px 5px', borderRadius: 3 }}>AUTO</span>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="nuevo-nombre">
              Nombre Completo <span style={{ color: 'var(--clr-danger)' }}>*</span>
            </label>
            <input id="nuevo-nombre" className="form-input"
              style={{ borderColor: errors.name ? 'var(--clr-danger)' : undefined }}
              type="text" value={name} autoFocus
              onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: '' })) }}
              placeholder="Juan Pérez" />
            {errors.name && <span className="form-error">⚠ {errors.name}</span>}
          </div>
        </div>

        {/* Teléfono + Email */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="nuevo-telefono">
              Teléfono <span style={{ color: 'var(--clr-danger)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>📱</span>
              <input id="nuevo-telefono" className="form-input"
                style={{ paddingLeft: 36, borderColor: errors.phone ? 'var(--clr-danger)' : undefined }}
                type="tel" value={phone} inputMode="numeric"
                onChange={e => { setPhone(formatPhone(e.target.value)); setErrors(p => ({ ...p, phone: '' })) }}
                placeholder="9999-9999" maxLength={9} />
            </div>
            {errors.phone && <span className="form-error">⚠ {errors.phone}</span>}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="nuevo-email">
              Correo Electrónico <span style={{ fontSize: 11, color: 'var(--clr-text-muted)', fontWeight: 400 }}>(opcional)</span>
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>✉️</span>
              <input id="nuevo-email" className="form-input"
                style={{ paddingLeft: 36, borderColor: errors.email ? 'var(--clr-danger)' : undefined }}
                type="email" value={email}
                onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })) }}
                placeholder="correo@ejemplo.com" />
            </div>
            {errors.email && <span className="form-error">⚠ {errors.email}</span>}
          </div>
        </div>

        {/* Dirección */}
        <div className="form-group">
          <label className="form-label" htmlFor="nuevo-direccion">Dirección</label>
          <input id="nuevo-direccion" className="form-input" type="text" value={adress}
            onChange={e => setAdress(e.target.value)} placeholder="Col. El Mango, Tegucigalpa" />
        </div>

        {/* ── Categoría como botones ── */}
        {sectionLabel('🏷️', 'Clasificación del Cliente')}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {categorias.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>Cargando categorías...</div>
          ) : categorias.map(cat => {
            const selected = categoriaId === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                id={`cat-btn-${cat.id}`}
                onClick={() => setCatId(cat.id)}
                style={{
                  padding: '8px 20px',
                  borderRadius: 'var(--radius-full)',
                  border: `2px solid ${cat.color || '#3b82f6'}`,
                  background: selected ? (cat.color || '#3b82f6') : `${cat.color || '#3b82f6'}18`,
                  color: selected ? 'white' : (cat.color || '#3b82f6'),
                  fontWeight: 700, fontSize: 13,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  transform: selected ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: selected ? `0 4px 12px ${cat.color || '#3b82f6'}44` : 'none'
                }}
              >
                ● {cat.description}
              </button>
            )
          })}
        </div>

        {/* ── Botones ── */}
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'flex-end', marginTop: 'var(--spacing-sm)' }}>
          <button type="button" id="cliente-nuevo-cancelar" className="btn btn-outline" onClick={handleClose}>
            Cancelar
          </button>
          <button type="submit" id="cliente-nuevo-guardar" className="btn btn-primary" disabled={saving}>
            {saving ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                Guardando...
              </span>
            ) : '👤 Registrar Cliente'}
          </button>
        </div>
      </form>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(120%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .photo-overlay { pointer-events: none; }
        div:hover > .photo-overlay { opacity: 1 !important; }
      `}</style>
    </>
  )
}
