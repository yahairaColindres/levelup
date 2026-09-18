import React, { useState, useEffect, useCallback } from 'react'
import { UrlByCategory, UrlCategoryById } from '../Utils/Url'

export default function CategoriaClientes () {
  const [categorias, setCategorias]     = useState([])
  const [loading, setLoading]           = useState(true)
  const [modalOpen, setModalOpen]       = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null) // id a eliminar
  const [editando, setEditando]         = useState(null)   // categoria en edición
  const [formData, setFormData]         = useState({ description: '', name: '', color: '#3b82f6' })
  const [saving, setSaving]             = useState(false)
  const [error, setError]               = useState('')
  const [success, setSuccess]           = useState('')

  // ── Carga de categorías ────────────────────────────────────
  const fetchCategorias = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch(UrlByCategory())
      const data = await r.json()
      setCategorias(Array.isArray(data) ? data : [])
    } catch {
      setError('No se pudo cargar las categorías')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchCategorias() }, [fetchCategorias])

  // ── Abrir modal (nueva o edición) ──────────────────────────
  const abrirNueva = () => {
    setEditando(null)
    setFormData({ description: '', name: '', color: '#3b82f6' })
    setError('')
    setModalOpen(true)
  }

  const abrirEdicion = (cat) => {
    setEditando(cat)
    setFormData({
      description: cat.description || '',
      name: cat.name || cat.description || '',
      color: cat.color || '#3b82f6'
    })
    setError('')
    setModalOpen(true)
  }

  const cerrarModal = () => {
    setModalOpen(false)
    setEditando(null)
    setError('')
  }

  // ── Guardar (POST o PUT) ───────────────────────────────────
  const handleGuardar = async (e) => {
    e.preventDefault()
    if (!formData.description.trim()) {
      setError('La descripción es requerida')
      return
    }
    setSaving(true)
    setError('')
    try {
      const url    = editando ? UrlCategoryById(editando.id) : UrlByCategory()
      const method = editando ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (res.ok) {
        setSuccess(editando ? 'Categoría actualizada' : 'Categoría creada')
        cerrarModal()
        fetchCategorias()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(data.message || 'Error al guardar')
      }
    } catch {
      setError('No se pudo conectar con el servidor')
    } finally {
      setSaving(false)
    }
  }

  // ── Eliminar ───────────────────────────────────────────────
  const handleEliminar = async (id) => {
    setSaving(true)
    try {
      const res = await fetch(UrlCategoryById(id), { method: 'DELETE' })
      if (res.ok) {
        setSuccess('Categoría eliminada')
        setDeleteConfirm(null)
        fetchCategorias()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        const data = await res.json()
        setError(data.message || 'No se pudo eliminar')
        setDeleteConfirm(null)
      }
    } catch {
      setError('Error al eliminar')
    } finally {
      setSaving(false)
    }
  }

  // ── Colores predefinidos ───────────────────────────────────
  const COLORES = [
    { hex: '#3b82f6', label: 'Azul — Regular' },
    { hex: '#a855f7', label: 'Púrpura — VIP' },
    { hex: '#22c55e', label: 'Verde — Nuevo' },
    { hex: '#f97316', label: 'Naranja — Premium' },
    { hex: '#ef4444', label: 'Rojo — Prioritario' },
    { hex: '#06b6d4', label: 'Cyan — Corporativo' },
    { hex: '#eab308', label: 'Amarillo — Frecuente' },
    { hex: '#8b949e', label: 'Gris — Inactivo' },
  ]

  const getBadgeStyle = (color) => ({
    background: `${color}22`,
    color: color,
    border: `1px solid ${color}55`,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    padding: '3px 12px',
    borderRadius: 'var(--radius-full)',
    fontSize: 12,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  })

  return (
    <main className="page-content">

      {/* ── Encabezado ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>🏷️ Categorías de Cliente</h1>
          <p>Administra los tipos y clasificaciones de clientes del taller</p>
        </div>
        <button
          id="btn-nueva-categoria"
          className="btn btn-primary"
          onClick={abrirNueva}
        >
          ＋ Nueva Categoría
        </button>
      </div>

      {/* ── Alertas globales ── */}
      {success && <div className="alert alert-success" style={{ marginBottom: 'var(--spacing-md)' }}>✅ {success}</div>}
      {error && !modalOpen && <div className="alert alert-danger" style={{ marginBottom: 'var(--spacing-md)' }}>⚠️ {error}</div>}

      {/* ── Tabla de categorías ── */}
      <div className="card">
        <div className="card-header">
          <h2>📋 Categorías Registradas</h2>
          <span style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>
            {categorias.length} categoría{categorias.length !== 1 ? 's' : ''}
          </span>
        </div>

        {loading ? (
          <div style={{ padding: 'var(--spacing-lg)' }}>
            {[1,2,3].map(i => (
              <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8, borderRadius: 'var(--radius-md)' }} />
            ))}
          </div>
        ) : categorias.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏷️</div>
            <h3>No hay categorías registradas</h3>
            <p>Crea la primera categoría para clasificar a tus clientes</p>
            <button
              id="empty-nueva-categoria"
              className="btn btn-primary"
              onClick={abrirNueva}
            >
              ＋ Crear Primera Categoría
            </button>
          </div>
        ) : (
          <div style={{ padding: 0 }}>
            <table className="data-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre / Descripción</th>
                  <th>Badge</th>
                  <th>Color</th>
                  <th>Clientes</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((cat, i) => (
                  <tr key={cat.id}>
                    <td style={{ color: 'var(--clr-text-muted)', fontSize: 13 }}>
                      {cat.id}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)' }}>
                        {cat.description || cat.name || '—'}
                      </div>
                      {cat.name && cat.name !== cat.description && (
                        <div style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>{cat.name}</div>
                      )}
                    </td>
                    <td>
                      <span style={getBadgeStyle(cat.color || '#3b82f6')}>
                        ● {cat.description || cat.name}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: 24, height: 24,
                          borderRadius: 6,
                          background: cat.color || '#3b82f6',
                          border: '2px solid rgba(255,255,255,0.1)',
                          flexShrink: 0
                        }} />
                        <span style={{ fontSize: 12, color: 'var(--clr-text-muted)', fontFamily: 'monospace' }}>
                          {cat.color || '#3b82f6'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>
                        {cat.Costumers?.length ?? cat._count?.Costumers ?? '—'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button
                          id={`editar-cat-${cat.id}`}
                          className="btn btn-outline btn-sm"
                          onClick={() => abrirEdicion(cat)}
                          title="Editar categoría"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          id={`eliminar-cat-${cat.id}`}
                          className="btn btn-danger btn-sm"
                          onClick={() => setDeleteConfirm(cat)}
                          title="Eliminar categoría"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Guía de uso ── */}
      <div className="card" style={{ marginTop: 'var(--spacing-lg)' }}>
        <div className="card-header">
          <h2>💡 Guía de Clasificación</h2>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-md)' }}>
            {[
              { emoji: '🆕', titulo: 'Nuevo', desc: 'Primera visita al taller', color: '#22c55e' },
              { emoji: '👤', titulo: 'Regular', desc: 'Visita con frecuencia', color: '#3b82f6' },
              { emoji: '⭐', titulo: 'VIP', desc: 'Cliente preferencial', color: '#a855f7' },
              { emoji: '🏢', titulo: 'Corporativo', desc: 'Empresa o negocio', color: '#06b6d4' },
            ].map(c => (
              <div key={c.titulo} style={{
                padding: 'var(--spacing-md)',
                background: 'var(--clr-bg-elevated)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--clr-border)',
                display: 'flex', gap: 'var(--spacing-sm)', alignItems: 'flex-start'
              }}>
                <span style={{ fontSize: 24 }}>{c.emoji}</span>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)', fontSize: 14 }}>
                    <span style={getBadgeStyle(c.color)}>{c.titulo}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--clr-text-muted)', marginTop: 4 }}>{c.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ MODAL: Crear / Editar ══════════════════════════════ */}
      {modalOpen && (
        <div
          className="modal-overlay"
          onClick={e => e.target === e.currentTarget && cerrarModal()}
        >
          <div className="modal-container">
            <div className="modal-header">
              <h2>{editando ? '✏️ Editar Categoría' : '➕ Nueva Categoría'}</h2>
              <button id="modal-close-cat" className="modal-close-btn" onClick={cerrarModal}>✕</button>
            </div>

            <form onSubmit={handleGuardar}>
              <div className="modal-body">
                {error && <div className="alert alert-danger" style={{ marginBottom: 'var(--spacing-md)' }}>⚠️ {error}</div>}

                {/* Descripción (nombre principal) */}
                <div className="form-group">
                  <label className="form-label" htmlFor="cat-description">
                    Descripción <span style={{ color: 'var(--clr-danger)' }}>*</span>
                  </label>
                  <input
                    id="cat-description"
                    className="form-input"
                    type="text"
                    value={formData.description}
                    onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                    placeholder="Ej: VIP, Regular, Nuevo, Corporativo..."
                    autoFocus
                  />
                  <span style={{ fontSize: 12, color: 'var(--clr-text-muted)', marginTop: 4 }}>
                    Este nombre aparece en los badges de los clientes
                  </span>
                </div>

                {/* Color */}
                <div className="form-group">
                  <label className="form-label">Color del Badge</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    {COLORES.map(c => (
                      <button
                        key={c.hex}
                        type="button"
                        id={`color-${c.hex.replace('#','')}`}
                        onClick={() => setFormData(p => ({ ...p, color: c.hex }))}
                        title={c.label}
                        style={{
                          width: 36, height: 36,
                          borderRadius: 8,
                          background: c.hex,
                          border: formData.color === c.hex
                            ? '3px solid white'
                            : '2px solid transparent',
                          cursor: 'pointer',
                          outline: formData.color === c.hex ? `2px solid ${c.hex}` : 'none',
                          transition: 'all 0.15s',
                          flexShrink: 0
                        }}
                      />
                    ))}
                    {/* Color personalizado */}
                    <input
                      id="cat-color-custom"
                      type="color"
                      value={formData.color}
                      onChange={e => setFormData(p => ({ ...p, color: e.target.value }))}
                      style={{
                        width: 36, height: 36,
                        padding: 2,
                        borderRadius: 8,
                        border: '2px solid var(--clr-border)',
                        background: 'var(--clr-bg-card)',
                        cursor: 'pointer'
                      }}
                      title="Color personalizado"
                    />
                  </div>

                  {/* Preview del badge */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>Vista previa:</span>
                    <span style={getBadgeStyle(formData.color)}>
                      ● {formData.description || 'Categoría'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  id="cat-cancelar"
                  className="btn btn-outline"
                  onClick={cerrarModal}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="cat-guardar"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? '⏳ Guardando...' : editando ? '💾 Actualizar' : '➕ Crear Categoría'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══ MODAL: Confirmar eliminación ══════════════════════ */}
      {deleteConfirm && (
        <div
          className="modal-overlay"
          onClick={e => e.target === e.currentTarget && setDeleteConfirm(null)}
        >
          <div className="modal-container" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2>🗑️ Eliminar Categoría</h2>
              <button className="modal-close-btn" onClick={() => setDeleteConfirm(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-warning">
                ⚠️ ¿Estás seguro de que deseas eliminar la categoría{' '}
                <strong>"{deleteConfirm.description}"</strong>?
                <br /><br />
                Los clientes asignados a esta categoría perderán su clasificación.
              </div>
            </div>
            <div className="modal-footer">
              <button
                id="cat-cancelar-delete"
                className="btn btn-outline"
                onClick={() => setDeleteConfirm(null)}
              >
                Cancelar
              </button>
              <button
                id="cat-confirmar-delete"
                className="btn btn-danger"
                onClick={() => handleEliminar(deleteConfirm.id)}
                disabled={saving}
              >
                {saving ? '⏳ Eliminando...' : '🗑️ Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
