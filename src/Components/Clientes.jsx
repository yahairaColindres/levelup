import React, { useState, useEffect, useCallback } from 'react'
import { UrlCustomer } from '../Utils/Url'
import ClienteNuevo from './ClienteNuevo'
import ClienteDetalle from './ClienteDetalle'

const PER_PAGE = 15
const BACKEND  = 'http://localhost:3001'

function formatPhone (p = '') {
  const d = p.replace(/\D/g,'')
  if (d.length <= 4) return d
  return d.slice(0,4) + '-' + d.slice(4)
}

function whatsappLink (phone = '') {
  const digits = phone.replace(/\D/g,'')
  // Agregar código de Honduras 504 si no lo tiene
  const full = digits.startsWith('504') ? digits : `504${digits}`
  return `https://wa.me/${full}`
}

function Avatar ({ client }) {
  const src = client.photo_url ? `${BACKEND}${client.photo_url}` : null
  const initials = (client.name || '?').split(' ').slice(0,2).map(w => w[0]).join('').toUpperCase()
  return (
    <div style={{
      width: 36, height: 36, borderRadius: '50%',
      background: src ? 'transparent' : 'linear-gradient(135deg, var(--clr-primary), var(--clr-accent))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'white', fontWeight: 700, fontSize: 13, flexShrink: 0, overflow: 'hidden'
    }}>
      {src
        ? <img src={src} alt={client.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : initials
      }
    </div>
  )
}

export default function Clientes () {
  const [clientes, setClientes]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [filtrocat, setFiltrocat] = useState('') // categoría seleccionada
  const [categorias, setCategorias] = useState([])
  const [page, setPage]           = useState(1)
  const [modalNuevo, setModalNuevo]   = useState(false)
  const [detalle, setDetalle]     = useState(null)

  // Cargar categorías para filtros
  useEffect(() => {
    fetch('http://localhost:3001/api/category')
      .then(r => r.json())
      .then(d => setCategorias(Array.isArray(d) ? d : []))
      .catch(() => {})
  }, [])

  const cargar = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const r = await fetch(`${UrlCustomer()}?${params}`)
      const data = await r.json()
      setClientes(Array.isArray(data) ? data : [])
      setPage(1)
    } catch { setClientes([]) }
    finally  { setLoading(false) }
  }, [search])

  useEffect(() => { cargar() }, [cargar])

  // Filtro local por categoría
  const filtrados = filtrocat
    ? clientes.filter(c => c.CategoryCostumer?.id === Number(filtrocat))
    : clientes

  // Paginación
  const totalPages = Math.max(1, Math.ceil(filtrados.length / PER_PAGE))
  const pageData   = filtrados.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  // Páginas visibles
  const pageNums = () => {
    const pages = []
    const start = Math.max(1, page - 2)
    const end   = Math.min(totalPages, page + 2)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  }

  const handleClose = () => { setModalNuevo(false); setDetalle(null); cargar() }

  return (
    <main className="page-content">
      {/* ── Header ── */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>👥 Clientes</h1>
          <p>{filtrados.length} cliente{filtrados.length !== 1 ? 's' : ''} registrados</p>
        </div>
        <button id="btn-nuevo-cliente" className="btn btn-primary" onClick={() => setModalNuevo(true)}>
          ＋ Nuevo Cliente
        </button>
      </div>

      {/* ── Filtros ── */}
      <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
          <input id="cliente-search" className="form-input" style={{ paddingLeft: 36 }}
            placeholder="Buscar por nombre..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Botones de categoría como filtro */}
        <button
          id="filtro-todos"
          className="btn btn-sm"
          onClick={() => { setFiltrocat(''); setPage(1) }}
          style={{
            background: filtrocat === '' ? 'var(--clr-primary)' : 'var(--clr-bg-elevated)',
            color: filtrocat === '' ? 'white' : 'var(--clr-text-muted)',
            border: '1px solid var(--clr-border)'
          }}
        >
          🌐 Todos
        </button>
        {categorias.map(cat => (
          <button
            key={cat.id}
            id={`filtro-cat-${cat.id}`}
            className="btn btn-sm"
            onClick={() => { setFiltrocat(String(cat.id)); setPage(1) }}
            style={{
              background: filtrocat === String(cat.id) ? (cat.color || 'var(--clr-primary)') : `${cat.color || 'var(--clr-primary)'}15`,
              color:      filtrocat === String(cat.id) ? 'white' : (cat.color || 'var(--clr-primary)'),
              border:     `1px solid ${cat.color || 'var(--clr-primary)'}`,
              fontWeight: 600
            }}
          >
            ● {cat.description}
          </button>
        ))}
      </div>

      {/* ── Tabla ── */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 'var(--spacing-lg)' }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} className="skeleton" style={{ height: 52, marginBottom: 8, borderRadius: 8 }} />
            ))}
          </div>
        ) : filtrados.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No hay clientes registrados</h3>
            <p>Agrega el primer cliente del taller</p>
            <button id="empty-nuevo-cliente" className="btn btn-primary" onClick={() => setModalNuevo(true)}>
              ＋ Nuevo Cliente
            </button>
          </div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 44 }}></th>
                  <th>Cliente</th>
                  <th>Teléfono</th>
                  <th>Categoría</th>
                  <th>Correo</th>
                  <th>Dirección</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pageData.map(c => {
                  const cat   = c.CategoryCostumer
                  const color = cat?.color || '#3b82f6'
                  return (
                    <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => setDetalle(c)}>
                      <td onClick={e => e.stopPropagation()}>
                        <Avatar client={c} />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--clr-text-primary)' }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--clr-text-muted)', fontFamily: 'monospace' }}>
                          CLI-{String(c.id).padStart(6,'0')}
                        </div>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 14, color: 'var(--clr-text-secondary)' }}>
                            📱 {formatPhone(c.phone)}
                          </span>
                          {c.phone && (
                            <a
                              href={whatsappLink(c.phone)}
                              target="_blank"
                              rel="noreferrer"
                              id={`wa-${c.id}`}
                              onClick={e => e.stopPropagation()}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 4,
                                background: '#25d36620', color: '#25d366',
                                border: '1px solid #25d36640',
                                padding: '3px 10px', borderRadius: 20,
                                fontSize: 12, fontWeight: 700,
                                textDecoration: 'none',
                                transition: 'all 0.15s'
                              }}
                              title="Abrir WhatsApp"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="#25d366">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.123 1.528 5.855L.057 23.928a.5.5 0 0 0 .615.615l6.073-1.471A11.934 11.934 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.7-.524-5.24-1.428l-.376-.224-3.893.943.943-3.893-.224-.376A9.96 9.96 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                              </svg>
                              WhatsApp
                            </a>
                          )}
                        </div>
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        {cat ? (
                          <span style={{
                            padding: '4px 12px', borderRadius: 20,
                            background: `${color}22`, color, border: `1px solid ${color}55`,
                            fontSize: 12, fontWeight: 700
                          }}>● {cat.description}</span>
                        ) : <span style={{ color: 'var(--clr-text-muted)', fontSize: 12 }}>—</span>}
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>
                        {c.email || <span style={{ opacity: 0.4 }}>—</span>}
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--clr-text-muted)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.adress || '—'}
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                          <button id={`edit-cli-${c.id}`} className="btn btn-outline btn-sm" onClick={() => setDetalle(c)} title="Editar cliente">✏️</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {/* ── Paginación ── */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px',
                borderTop: '1px solid var(--clr-border)',
                background: 'var(--clr-bg-elevated)'
              }}>
                <span style={{ fontSize: 13, color: 'var(--clr-text-muted)' }}>
                  Mostrando {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtrados.length)} de {filtrados.length} clientes
                </span>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  <button id="pag-prev" className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Anterior</button>
                  {pageNums().map(n => (
                    <button
                      key={n}
                      id={`pag-${n}`}
                      className="btn btn-sm"
                      onClick={() => setPage(n)}
                      style={{
                        minWidth: 34,
                        background: n === page ? 'var(--clr-primary)' : 'var(--clr-bg-card)',
                        color:      n === page ? 'white' : 'var(--clr-text-secondary)',
                        border:     `1px solid ${n === page ? 'var(--clr-primary)' : 'var(--clr-border)'}`,
                        fontWeight: n === page ? 700 : 400
                      }}
                    >{n}</button>
                  ))}
                  <button id="pag-next" className="btn btn-outline btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Siguiente →</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Modal Nuevo Cliente ── */}
      {modalNuevo && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && handleClose()}>
          <div className="modal-container">
            <div className="modal-header">
              <h2>👤 Nuevo Cliente</h2>
              <button id="close-modal-nuevo" className="modal-close-btn" onClick={handleClose}>✕</button>
            </div>
            <div className="modal-body">
              <ClienteNuevo handleClose={handleClose} />
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Detalle/Edición ── */}
      {detalle && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && handleClose()}>
          <div className="modal-container">
            <div className="modal-header">
              <h2>✏️ Editar Cliente</h2>
              <button id="close-modal-detalle" className="modal-close-btn" onClick={handleClose}>✕</button>
            </div>
            <div className="modal-body">
              <ClienteDetalle clientes={detalle} handleClose={handleClose} />
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
