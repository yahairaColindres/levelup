import React, { useEffect, useState } from 'react'
import CardEquipo from './CardEquipo'
import EquipoNuevo from './EquipoNuevo'

// URLs del equipo — conectar al backend real
const URL_EQUIPOS        = 'http://localhost:3001/api/equipment'
const URL_EQUIPOS_BUSCAR = 'http://localhost:3001/api/equipment?search='

const ESTADOS = ['todos', 'Recibido', 'En diagnóstico', 'En reparación', 'Listo', 'Entregado']
const PRIORIDADES = ['todas', 'Alta', 'Media', 'Baja']

export default function Equipos () {
  const [equipos, setEquipos] = useState([])
  const [search, setSearch] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [filtroPrioridad, setFiltroPrioridad] = useState('todas')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchEquipos = (searchVal) => {
    setLoading(true)
    const url = searchVal
      ? URL_EQUIPOS_BUSCAR + searchVal
      : URL_EQUIPOS

    fetch(url)
      .then(r => r.json())
      .then(data => {
        // Compatibilidad: la API puede devolver array o { results: [...] }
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
    return okEstado && okPrior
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

      {/* Búsqueda */}
      <div className="filter-bar">
        <div className="search-bar" style={{ flex: 1 }}>
          <span className="search-bar-icon">🔍</span>
          <input
            id="search-equipos"
            type="text"
            placeholder="Buscar equipo por nombre o modelo..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Filtro por Estado */}
      <div style={{ marginBottom: 'var(--spacing-sm)' }}>
        <div style={{ fontSize: 11, color: 'var(--clr-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
          Estado
        </div>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          {ESTADOS.map(est => (
            <button
              key={est}
              id={`filtro-estado-${est}`}
              className={`filter-chip${filtroEstado === est ? ' active' : ''}`}
              onClick={() => setFiltroEstado(est)}
            >
              {estadoEmoji[est] || ''} {est === 'todos' ? 'Todos' : est}
            </button>
          ))}
        </div>
      </div>

      {/* Filtro por Prioridad */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div style={{ fontSize: 11, color: 'var(--clr-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
          Prioridad
        </div>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          {PRIORIDADES.map(p => (
            <button
              key={p}
              id={`filtro-prioridad-${p}`}
              className={`filter-chip${filtroPrioridad === p ? ' active' : ''}`}
              onClick={() => setFiltroPrioridad(p)}
              style={{
                color: p === 'Alta' ? 'var(--clr-priority-high)'
                  : p === 'Media' ? 'var(--clr-priority-medium)'
                  : p === 'Baja' ? 'var(--clr-priority-low)'
                  : undefined
              }}
            >
              {p === 'Alta' ? '🔴' : p === 'Media' ? '🟡' : p === 'Baja' ? '🟢' : '🌐'} {p === 'todas' ? 'Todas' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Resumen */}
      <div style={{ fontSize: 13, color: 'var(--clr-text-muted)', marginBottom: 'var(--spacing-md)' }}>
        {equiposFiltrados.length} equipo{equiposFiltrados.length !== 1 ? 's' : ''} encontrado{equiposFiltrados.length !== 1 ? 's' : ''}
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
