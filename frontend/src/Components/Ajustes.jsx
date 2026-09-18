import React, { useState, useEffect, useCallback } from 'react'
import { UrlByCategory, UrlCategoryById, UrlEquipmentType, UrlEquipmentTypeById, UrlEquipmentModel, UrlEquipmentModelById, UrlBrands } from '../Utils/Url'
import BrandSelect from './BrandSelect'
import EquipmentTypeSelect from './EquipmentTypeSelect'

// ──────────────────────────────────────────────────────────────
// Reutilizable: tabla CRUD genérica
// ──────────────────────────────────────────────────────────────
function CrudTable ({ cols, rows, onEdit, onDelete, loading }) {
  if (loading) return (
    <div style={{ padding: 'var(--spacing-lg)' }}>
      {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8, borderRadius: 8 }} />)}
    </div>
  )
  if (!rows.length) return (
    <div style={{ padding: 32, textAlign: 'center', color: 'var(--clr-text-muted)' }}>
      No hay registros. Crea el primero 👆
    </div>
  )
  return (
    <table className="data-table">
      <thead><tr>{cols.map(c => <th key={c.key}>{c.label}</th>)}<th style={{ textAlign:'right' }}>Acciones</th></tr></thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={row.id || i}>
            {cols.map(c => <td key={c.key}>{c.render ? c.render(row) : row[c.key] ?? '—'}</td>)}
            <td>
              <div style={{ display:'flex', gap:4, justifyContent:'flex-end' }}>
                <button className="btn btn-outline btn-sm" onClick={() => onEdit(row)}>✏️ Editar</button>
                <button className="btn btn-danger btn-sm"  onClick={() => onDelete(row)}>🗑️</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// ──────────────────────────────────────────────────────────────
//  Pestaña CATEGORÍAS
// ──────────────────────────────────────────────────────────────
const COLORES_PRESET = [
  '#22c55e','#3b82f6','#a855f7','#f97316','#ef4444','#06b6d4','#eab308','#8b949e'
]

function TabCategorias () {
  const [rows, setRows]           = useState([])
  const [loading, setLoading]     = useState(true)
  const [modal, setModal]         = useState(false)
  const [editando, setEdit]       = useState(null)
  const [deleteConfirm, setDel]   = useState(null)
  const [desc, setDesc]           = useState('')
  const [color, setColor]         = useState('#3b82f6')
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [ok, setOk]               = useState('')

  const cargar = useCallback(async () => {
    setLoading(true)
    try { const r = await fetch(UrlByCategory()); setRows(await r.json()) }
    catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  const abrirModal = (cat = null) => {
    setEdit(cat)
    setDesc(cat?.description || '')
    setColor(cat?.color || '#3b82f6')
    setError('')
    setModal(true)
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (!desc.trim()) { setError('La descripción es requerida'); return }
    setSaving(true); setError('')
    try {
      const url    = editando ? UrlCategoryById(editando.id) : UrlByCategory()
      const method = editando ? 'PUT' : 'POST'
      const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ description: desc, color }) })
      if (r.ok) { setModal(false); cargar(); setOk(editando ? 'Categoría actualizada' : 'Categoría creada'); setTimeout(() => setOk(''), 3000) }
      else { const d = await r.json(); setError(d.message || 'Error') }
    } catch { setError('Sin conexión') }
    finally { setSaving(false) }
  }

  const eliminar = async (id) => {
    try { await fetch(UrlCategoryById(id), { method: 'DELETE' }); setDel(null); cargar(); setOk('Eliminado'); setTimeout(() => setOk(''), 3000) }
    catch { setError('Error al eliminar') }
  }

  const cols = [
    { key: 'id',          label: '#' },
    { key: 'description', label: 'Descripción' },
    { key: 'color', label: 'Badge', render: r => (
      <span style={{ padding:'3px 14px', borderRadius:20, background:`${r.color||'#3b82f6'}22`, color: r.color||'#3b82f6', border:`1px solid ${r.color||'#3b82f6'}55`, fontWeight:700, fontSize:12 }}>
        ● {r.description}
      </span>
    )}
  ]

  return (
    <>
      {ok && <div className="alert alert-success" style={{ marginBottom: 12 }}>✅ {ok}</div>}
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'var(--spacing-md)' }}>
        <button id="btn-nueva-cat-ajustes" className="btn btn-primary" onClick={() => abrirModal()}>＋ Nueva Categoría</button>
      </div>
      <div className="card">
        <CrudTable cols={cols} rows={rows} loading={loading} onEdit={r => abrirModal(r)} onDelete={r => setDel(r)} />
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal-container" style={{ maxWidth: 480 }}>
            <div className="modal-header"><h2>{editando ? '✏️ Editar Categoría' : '🏷️ Nueva Categoría'}</h2><button className="modal-close-btn" onClick={() => setModal(false)}>✕</button></div>
            <form onSubmit={guardar}>
              <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:'var(--spacing-md)' }}>
                {error && <div className="alert alert-danger">⚠️ {error}</div>}
                <div className="form-group">
                  <label className="form-label" htmlFor="aj-cat-desc">Descripción <span style={{ color:'var(--clr-danger)' }}>*</span></label>
                  <input id="aj-cat-desc" className="form-input" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Ej: VIP, Regular, Nuevo..." autoFocus />
                </div>
                <div className="form-group">
                  <label className="form-label">Color del Badge</label>
                  <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom: 8 }}>
                    {COLORES_PRESET.map(c => (
                      <button key={c} type="button" onClick={() => setColor(c)} style={{
                        width:32, height:32, borderRadius:8, background:c, border: color===c ? '3px solid white' : '2px solid transparent',
                        outline: color===c ? `2px solid ${c}` : 'none', cursor:'pointer', transition:'all 0.15s'
                      }} />
                    ))}
                    <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ width:32, height:32, padding:2, borderRadius:8, border:'2px solid var(--clr-border)', cursor:'pointer', background:'var(--clr-bg-card)' }} />
                  </div>
                  <span style={{ fontSize:12, color:'var(--clr-text-muted)' }}>Preview: </span>
                  <span style={{ padding:'3px 14px', borderRadius:20, background:`${color}22`, color, border:`1px solid ${color}55`, fontWeight:700, fontSize:12 }}>● {desc || 'Categoría'}</span>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '⏳...' : editando ? '💾 Actualizar' : '➕ Crear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDel(null)}>
          <div className="modal-container" style={{ maxWidth:400 }}>
            <div className="modal-header"><h2>🗑️ Confirmar</h2><button className="modal-close-btn" onClick={() => setDel(null)}>✕</button></div>
            <div className="modal-body"><div className="alert alert-warning">¿Eliminar la categoría <strong>"{deleteConfirm.description}"</strong>?</div></div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDel(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => eliminar(deleteConfirm.id)}>🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ──────────────────────────────────────────────────────────────
//  Pestaña TIPOS DE EQUIPO
// ──────────────────────────────────────────────────────────────

function TabTipos () {
  const [rows, setRows]   = useState([])
  const [loading, setLoad] = useState(true)
  const [modal, setModal] = useState(false)
  const [editando, setEdit] = useState(null)
  const [del, setDel]     = useState(null)
  const [nombre, setNombre] = useState('')
  const [desc, setDesc]   = useState('')
  const [photo, setPhoto] = useState('')
  const [saving, setSave] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk]       = useState('')

  const cargar = useCallback(async () => {
    setLoad(true)
    try { const r = await fetch(UrlEquipmentType()); setRows(await r.json()) }
    catch {} finally { setLoad(false) }
  }, [])
  useEffect(() => { cargar() }, [cargar])

  const abrir = (t = null) => {
    setEdit(t)
    setNombre(t?.name || '')
    setDesc(t?.description || '')
    setPhoto(t?.photo || '')
    setError('')
    setModal(true)
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no debe superar los 5MB')
      return
    }
    const reader = new FileReader()
    reader.onload = (event) => setPhoto(event.target.result)
    reader.readAsDataURL(file)
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (!nombre.trim()) { setError('El nombre es requerido'); return }
    setSave(true); setError('')
    try {
      const url = editando ? UrlEquipmentTypeById(editando.id) : UrlEquipmentType()
      const m   = editando ? 'PUT' : 'POST'
      const r   = await fetch(url, {
        method: m,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nombre, description: desc, photo: photo || null })
      })
      if (r.ok) { setModal(false); cargar(); setOk(editando ? 'Tipo actualizado' : 'Tipo creado'); setTimeout(() => setOk(''), 3000) }
      else { const d = await r.json(); setError(d.message || 'Error') }
    } catch { setError('Sin conexión') }
    finally { setSave(false) }
  }

  const eliminar = async (id) => {
    try { await fetch(UrlEquipmentTypeById(id), { method:'DELETE' }); setDel(null); cargar(); setOk('Eliminado'); setTimeout(() => setOk(''), 3000) }
    catch { setError('Error') }
  }

  const cols = [
    { key:'id', label:'#' },
    {
      key:'photo',
      label:'Ícono / Imagen',
      render: r => (
        <div style={{
          width: 38, height: 38, borderRadius: 6,
          background: 'var(--bg-input, #0f172a)',
          border: '1px solid var(--border-color, #333d52)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden', fontSize: 20
        }}>
          {r.photo ? (
            <img src={r.photo} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <span>🔌</span>
          )}
        </div>
      )
    },
    { key:'name',        label:'Nombre' },
    { key:'description', label:'Descripción' }
  ]

  return (
    <>
      {ok && <div className="alert alert-success" style={{ marginBottom:12 }}>✅ {ok}</div>}
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'var(--spacing-md)' }}>
        <button id="btn-nuevo-tipo" className="btn btn-primary" onClick={() => abrir()}>＋ Nuevo Tipo de Equipo</button>
      </div>
      <div className="card">
        <CrudTable cols={cols} rows={rows} loading={loading} onEdit={abrir} onDelete={setDel} />
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal-container" style={{ maxWidth:460 }}>
            <div className="modal-header"><h2>{editando ? '✏️ Editar Tipo' : '🔧 Nuevo Tipo'}</h2><button className="modal-close-btn" onClick={() => setModal(false)}>✕</button></div>
            <form onSubmit={guardar}>
              <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:'var(--spacing-md)' }}>
                {error && <div className="alert alert-danger">⚠️ {error}</div>}
                
                {/* Vista previa y carga de Imagen / Ícono */}
                <div className="form-group">
                  <label className="form-label">Imagen o Ícono del Tipo</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '10px', background: 'var(--bg-input, #0f172a)', borderRadius: '8px', border: '1px solid var(--border-color, #333d52)' }}>
                    <div style={{
                      width: 54, height: 54, borderRadius: 8,
                      background: '#ffffff',
                      border: '1px solid #334155',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      overflow: 'hidden', flexShrink: 0
                    }}>
                      {photo ? (
                        <img src={photo} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      ) : (
                        <span style={{ fontSize: 26 }}>🔌</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                          📷 {photo ? 'Cambiar Foto' : 'Subir Imagen'}
                          <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
                        </label>
                        {photo && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => setPhoto('')}
                            style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' }}
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>PNG, JPG o WebP del dispositivo</span>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="aj-tipo-nombre">Nombre del Tipo <span style={{ color:'var(--clr-danger)' }}>*</span></label>
                  <input id="aj-tipo-nombre" className="form-input" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Ej: Laptop, Celular, TV..." autoFocus />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="aj-tipo-desc">Descripción</label>
                  <input id="aj-tipo-desc" className="form-input" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Descripción opcional" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '⏳...' : editando ? '💾 Actualizar' : '➕ Crear'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {del && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDel(null)}>
          <div className="modal-container" style={{ maxWidth:400 }}>
            <div className="modal-header"><h2>🗑️ Confirmar</h2><button className="modal-close-btn" onClick={() => setDel(null)}>✕</button></div>
            <div className="modal-body"><div className="alert alert-warning">¿Eliminar el tipo <strong>"{del.name}"</strong>? Se eliminarán también sus modelos.</div></div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDel(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => eliminar(del.id)}>🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ──────────────────────────────────────────────────────────────
//  Pestaña MODELOS
// ──────────────────────────────────────────────────────────────
function TabModelos () {
  const [tipos, setTipos]           = useState([])
  const [brands, setBrands]         = useState([])
  const [rows, setRows]             = useState([])
  const [loading, setLoad]          = useState(true)
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroMarca, setFiltroMarca] = useState('')
  const [modal, setModal]           = useState(false)
  const [editando, setEdit]         = useState(null)
  const [del, setDel]               = useState(null)
  const [nombre, setNombre]         = useState('')
  const [tipoId, setTipoId]         = useState('')
  const [brandId, setBrandId]       = useState('')
  const [saving, setSave]           = useState(false)
  const [error, setError]           = useState('')
  const [ok, setOk]                 = useState('')

  const cargar = useCallback(async () => {
    setLoad(true)
    try {
      const q = []
      if (filtroTipo) q.push(`typeId=${filtroTipo}`)
      if (filtroMarca) q.push(`brandId=${filtroMarca}`)
      const qs = q.length > 0 ? `?${q.join('&')}` : ''
      const r = await fetch(`${UrlEquipmentModel()}${qs}`)
      setRows(await r.json())
    } catch {} finally { setLoad(false) }
  }, [filtroTipo, filtroMarca])

  useEffect(() => { cargar() }, [cargar])

  useEffect(() => {
    fetch(UrlEquipmentType())
      .then(r => r.json())
      .then(d => setTipos(Array.isArray(d) ? d : []))
      .catch(() => {})

    fetch(UrlBrands())
      .then(r => r.json())
      .then(d => setBrands(Array.isArray(d) ? d : []))
      .catch(() => {})
  }, [])

  const abrir = (m = null) => {
    setEdit(m)
    setNombre(m?.name || '')
    setTipoId(m?.equipmentTypeId ? String(m.equipmentTypeId) : (filtroTipo || ''))
    setBrandId(m?.brandId ? String(m.brandId) : (filtroMarca || ''))
    setError('')
    setModal(true)
  }

  const guardar = async (e) => {
    e.preventDefault()
    if (!nombre.trim() || !tipoId) { setError('Nombre y tipo son requeridos'); return }
    setSave(true); setError('')
    try {
      const url = editando ? UrlEquipmentModelById(editando.id) : UrlEquipmentModel()
      const m   = editando ? 'PUT' : 'POST'
      const r   = await fetch(url, {
        method: m,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nombre,
          equipmentTypeId: Number(tipoId),
          brandId: brandId ? Number(brandId) : null
        })
      })
      if (r.ok) {
        setModal(false)
        cargar()
        setOk(editando ? 'Modelo actualizado' : 'Modelo creado')
        setTimeout(() => setOk(''), 3000)
      } else {
        const d = await r.json()
        setError(d.message || 'Error al guardar modelo')
      }
    } catch {
      setError('Sin conexión')
    } finally {
      setSave(false)
    }
  }

  const eliminar = async (id) => {
    try {
      await fetch(UrlEquipmentModelById(id), { method:'DELETE' })
      setDel(null)
      cargar()
      setOk('Modelo eliminado')
      setTimeout(() => setOk(''), 3000)
    } catch {
      setError('Error al eliminar')
    }
  }

  const cols = [
    { key:'id', label:'#' },
    {
      key:'equipmentTypeId',
      label:'Tipo de Dispositivo',
      render: r => {
        const t = r.equipmentType || tipos.find(x => x.id === r.equipmentTypeId)
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {t?.photo ? (
              <img
                src={t.photo}
                alt={t.name}
                style={{ width: 24, height: 24, objectFit: 'contain', borderRadius: 4, background: '#fff', padding: 2 }}
              />
            ) : (
              <span style={{ fontSize: 16 }}>🔌</span>
            )}
            <span>{t?.name || '—'}</span>
          </div>
        )
      }
    },
    {
      key:'brandId',
      label:'Marca',
      render: r => {
        const b = r.brand || brands.find(x => x.id === r.brandId)
        if (!b) return <span style={{ color: 'var(--clr-text-muted)' }}>Sin marca</span>
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {b.logo ? (
              <img
                src={b.logo}
                alt={b.name}
                style={{ width: 24, height: 24, objectFit: 'contain', borderRadius: 4, background: '#fff', padding: 2 }}
              />
            ) : (
              <div style={{ width: 22, height: 22, borderRadius: 3, background: '#0284c7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 'bold' }}>
                {b.name.charAt(0).toUpperCase()}
              </div>
            )}
            <span style={{ fontWeight: 500 }}>{b.name}</span>
          </div>
        )
      }
    },
    { key:'name', label:'Nombre del Modelo' }
  ]

  return (
    <>
      {ok && <div className="alert alert-success" style={{ marginBottom:12 }}>✅ {ok}</div>}
      
      {/* Barra de Filtros y Botón Nuevo Modelo */}
      <div style={{ display:'flex', gap:'var(--spacing-sm)', marginBottom:'var(--spacing-md)', alignItems:'center', flexWrap:'wrap' }}>
        <select
          id="aj-mod-filtro"
          className="form-select"
          style={{ maxWidth: 200 }}
          value={filtroTipo}
          onChange={e => setFiltroTipo(e.target.value)}
        >
          <option value="">📋 Todos los tipos</option>
          {tipos.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>

        <select
          id="aj-mod-filtro-marca"
          className="form-select"
          style={{ maxWidth: 200 }}
          value={filtroMarca}
          onChange={e => setFiltroMarca(e.target.value)}
        >
          <option value="">🏷️ Todas las marcas</option>
          {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>

        <button id="btn-nuevo-modelo" className="btn btn-primary" onClick={() => abrir()}>
          ＋ Nuevo Modelo
        </button>
      </div>

      <div className="card">
        <div className="card-header">
          <h2>📱 Modelos Registrados</h2>
          <span style={{ fontSize:13, color:'var(--clr-text-muted)' }}>
            {rows.length} modelo{rows.length !== 1 ? 's' : ''}
          </span>
        </div>
        <CrudTable cols={cols} rows={rows} loading={loading} onEdit={abrir} onDelete={setDel} />
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal-container" style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <h2>{editando ? '✏️ Editar Modelo' : '📱 Nuevo Modelo'}</h2>
              <button className="modal-close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={guardar}>
              <div className="modal-body" style={{ display:'flex', flexDirection:'column', gap:'var(--spacing-md)' }}>
                {error && <div className="alert alert-danger">⚠️ {error}</div>}
                
                {/* Selector Enriquecido de Tipo de Dispositivo con Dibujo Dentro */}
                <div className="form-group">
                  <label className="form-label" htmlFor="aj-mod-tipo">
                    🔧 Tipo de Dispositivo <span style={{ color:'var(--clr-danger)' }}>*</span>
                  </label>
                  <EquipmentTypeSelect
                    id="aj-mod-tipo"
                    value={tipoId}
                    onChange={setTipoId}
                    placeholder="Seleccionar Tipo de Dispositivo..."
                  />
                </div>

                {/* Selector Enriquecido de Marca con Logotipo Dentro */}
                <div className="form-group">
                  <label className="form-label" htmlFor="aj-mod-marca">
                    🏷️ Marca del Equipo <span style={{ fontSize: '11px', color: '#94a3b8' }}>(con logotipo)</span>
                  </label>
                  <BrandSelect
                    id="aj-mod-marca"
                    value={brandId}
                    onChange={setBrandId}
                    placeholder="Seleccionar Marca (HP, Dell, Apple, Samsung, Epson...)"
                  />
                </div>

                {/* Nombre del Modelo */}
                <div className="form-group">
                  <label className="form-label" htmlFor="aj-mod-nombre">
                    Nombre / Referencia del Modelo <span style={{ color:'var(--clr-danger)' }}>*</span>
                  </label>
                  <input
                    id="aj-mod-nombre"
                    className="form-input"
                    value={nombre}
                    onChange={e => setNombre(e.target.value)}
                    placeholder="Ej: LaserJet Pro M404dw, Inspiron 15, Galaxy S24..."
                    autoFocus
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? '⏳...' : editando ? '💾 Actualizar' : '➕ Crear Modelo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {del && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDel(null)}>
          <div className="modal-container" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2>🗑️ Confirmar</h2>
              <button className="modal-close-btn" onClick={() => setDel(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-warning">
                ¿Eliminar el modelo <strong>"{del.name}"</strong>?
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDel(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => eliminar(del.id)}>🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ──────────────────────────────────────────────────────────────
//  COMPONENTE PRINCIPAL Ajustes
// ──────────────────────────────────────────────────────────────
const TABS = [
  { key: 'categorias', label: '🏷️ Categorías de Cliente' },
  { key: 'tipos',      label: '🔧 Tipos de Equipo' },
  { key: 'modelos',    label: '📱 Modelos de Equipos' }
]

export default function Ajustes () {
  const [tab, setTab] = useState('categorias')

  return (
    <main className="page-content">
      <div className="page-header">
        <div className="page-header-left">
          <h1>⚙️ Ajustes</h1>
          <p>Configura categorías, tipos y modelos de equipos del taller</p>
        </div>
      </div>

      {/* Pestañas */}
      <div style={{
        display:'flex', gap:4,
        background:'var(--clr-bg-card)',
        border:'1px solid var(--clr-border)',
        borderRadius:'var(--radius-lg)',
        padding:4, marginBottom:'var(--spacing-lg)',
        width:'fit-content', flexWrap:'wrap'
      }}>
        {TABS.map(t => (
          <button key={t.key} id={`ajustes-tab-${t.key}`} onClick={() => setTab(t.key)}
            style={{
              padding:'9px 20px', borderRadius:'var(--radius-md)',
              border:'none', cursor:'pointer',
              fontFamily:'var(--font-display)', fontWeight:600, fontSize:14,
              transition:'all 0.2s',
              background: tab === t.key ? 'var(--clr-primary)' : 'transparent',
              color:      tab === t.key ? 'white' : 'var(--clr-text-muted)'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'categorias' && <TabCategorias />}
      {tab === 'tipos'      && <TabTipos />}
      {tab === 'modelos'    && <TabModelos />}
    </main>
  )
}
