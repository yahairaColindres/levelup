import React, { useEffect, useState } from 'react'
import CardEquipo from './CardEquipo'
import EquipoNuevo from './EquipoNuevo'
import { UrlEquipment, UrlBrands } from '../Utils/Url'

// URLs del equipo dinámicas
const URL_EQUIPOS        = UrlEquipment()
const URL_EQUIPOS_BUSCAR = `${UrlEquipment()}?search=`

const ESTADOS = ['todos', 'Recibido', 'En diagnóstico', 'En reparación', 'Listo', 'Entregado']
const PRIORIDADES = ['todas', 'Alta', 'Media', 'Baja']

export default function Equipos () {
  const [equipos, setEquipos] = useState([])
  const [brands, setBrands] = useState([])
  const [search, setSearch] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [filtroPrioridad, setFiltroPrioridad] = useState('todas')
  const [filtroMarca, setFiltroMarca] = useState('todas')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(UrlBrands())
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setBrands(data) })
      .catch(() => {})
  }, [])

  const fetchEquipos = (searchVal) => {
    setLoading(true)
    const url = searchVal
      ? URL_EQUIPOS_BUSCAR + searchVal
      : URL_EQUIPOS

    fetch(url)
      .then(r => r.json())
      .then(data => {
        const lista = Array.isArray(data) ? data
          : Array.isArray(data.results) ? data.results
          : []
        setEquipos(lista)
      })
      .catch(() => setEquipos([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    const timer = setTimeout(() => fetchEquipos(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  const equiposFiltrados = equipos.filter(eq => {
    const okEstado = filtroEstado === 'todos' || eq.estado === filtroEstado
    const okPrior  = filtroPrioridad === 'todas' || eq.priority === filtroPrioridad
    const okMarca  = filtroMarca === 'todas' || String(eq.brandId) === String(filtroMarca)
    return okEstado && okPrior && okMarca
  })

  const estadoEmoji = {
    'todos': '🌐',
    'Recibido': '📥',
    'En diagnóstico': '🔬',
    'En reparación': '🔧',
    'Listo': '✅',
    'Entregado': '📦'
  }

  return (
    <main className="page-content">

      {/* Encabezado */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>🔧 Equipos</h1>
          <p>Registro y seguimiento de equipos en servicio</p>
        </div>
        <button
          id="btn-nuevo-equipo"
          className="btn btn-accent"
          onClick={() => setOpen(true)}
        >
          ＋ Nuevo Equipo
        </button>
      </div>

      {/* Barra de Filtros Unificada y Limpia */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
        background: 'rgba(30, 37, 56, 0.7)',
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid var(--clr-border, #334155)',
        marginBottom: 'var(--spacing-md)'
      }}>
        {/* Campo de búsqueda */}
        <div className="search-bar" style={{ flex: '1 1 240px', minWidth: '220px', margin: 0 }}>
          <span className="search-bar-icon">🔍</span>
          <input
            id="search-equipos"
            type="text"
            placeholder="Buscar por nombre, modelo o cliente..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0 6px', fontSize: '14px' }}
              title="Borrar búsqueda"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filtro por Estado */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="filtro-estado-select" style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500, whiteSpace: 'nowrap' }}>
            Estado:
          </label>
          <select
            id="filtro-estado-select"
            className="form-select"
            style={{ width: 'auto', minWidth: '140px', padding: '6px 10px', fontSize: '13px' }}
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value)}
          >
            <option value="todos">📋 Todos los estados</option>
            <option value="Recibido">📥 Recibido</option>
            <option value="En diagnóstico">🔬 En diagnóstico</option>
            <option value="En reparación">🔧 En reparación</option>
            <option value="Listo">✅ Listo</option>
            <option value="Entregado">📦 Entregado</option>
          </select>
        </div>

        {/* Filtro por Prioridad */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="filtro-prioridad-select" style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500, whiteSpace: 'nowrap' }}>
            Prioridad:
          </label>
          <select
            id="filtro-prioridad-select"
            className="form-select"
            style={{ width: 'auto', minWidth: '120px', padding: '6px 10px', fontSize: '13px' }}
            value={filtroPrioridad}
            onChange={e => setFiltroPrioridad(e.target.value)}
          >
            <option value="todas">🌐 Todas</option>
            <option value="Alta">🔴 Alta</option>
            <option value="Media">🟡 Media</option>
            <option value="Baja">🟢 Baja</option>
          </select>
        </div>

        {/* Filtro por Marca */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="filtro-marca-select" style={{ fontSize: '13px', color: '#94a3b8', fontWeight: 500, whiteSpace: 'nowrap' }}>
            Marca:
          </label>
          <select
            id="filtro-marca-select"
            className="form-select"
            style={{ width: 'auto', minWidth: '140px', padding: '6px 10px', fontSize: '13px' }}
            value={filtroMarca}
            onChange={e => setFiltroMarca(e.target.value)}
          >
            <option value="todas">🏷️ Todas las marcas</option>
            {brands.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        {/* Botón para Limpiar Filtros */}
        {(filtroEstado !== 'todos' || filtroPrioridad !== 'todas' || filtroMarca !== 'todas' || search) && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setFiltroEstado('todos')
              setFiltroPrioridad('todas')
              setFiltroMarca('todas')
              setSearch('')
            }}
            style={{ fontSize: '12px', padding: '6px 12px' }}
          >
            🔄 Limpiar filtros
          </button>
        )}
      </div>

      {/* Resumen de resultados */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)', fontSize: 13, color: 'var(--clr-text-muted)' }}>
        <span>
          Mostrando <strong>{equiposFiltrados.length}</strong> de <strong>{equipos.length}</strong> equipos
        </span>
      </div>

      {/* Grid de equipos */}
      {loading ? (
        <div className="items-grid">
          {[1,2,3,4].map(i => (
            <div key={i} className="skeleton" style={{ height: 250, borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : equiposFiltrados.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-icon">🔧</div>
            <h3>No se encontraron equipos</h3>
            <p>
              {search
                ? `No hay equipos que coincidan con "${search}"`
                : 'Registra el primer equipo del taller'}
            </p>
            {!search && (
              <button
                id="empty-nuevo-equipo"
                className="btn btn-accent"
                onClick={() => setOpen(true)}
              >
                ＋ Registrar Equipo
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="items-grid">
          {equiposFiltrados.map((eq, i) => (
            <CardEquipo key={eq.id || i} info={eq} />
          ))}
        </div>
      )}

      {/* Modal nuevo equipo */}
      {open && (
        <div
          className="modal-overlay"
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div className="modal-container modal-lg">
            <div className="modal-header">
              <h2>🔧 Registrar Nuevo Equipo</h2>
              <button
                id="modal-close-equipo"
                className="modal-close-btn"
                onClick={() => setOpen(false)}
              >✕</button>
            </div>
            <div className="modal-body">
              <EquipoNuevo handleClose={() => { setOpen(false); fetchEquipos('') }} />
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
