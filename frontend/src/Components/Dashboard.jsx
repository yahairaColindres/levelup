import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { UrlCustomer } from '../Utils/Url'

const ESTADO_MOCK = {
  totalClientes: 0,
  equiposActivos: 0,
  diagnosticosPendientes: 0,
  entregadosMes: 0
}

// Accesos rápidos
const QuickActions = [
  { label: 'Nuevo Cliente', icon: '👤', to: '/clientes', color: 'blue', id: 'quick-nuevo-cliente' },
  { label: 'Nuevo Equipo', icon: '🔧', to: '/equipos', color: 'orange', id: 'quick-nuevo-equipo' },
  { label: 'Registrar Pago', icon: '💳', to: '/pagos', color: 'green', id: 'quick-registrar-pago' },
  { label: 'Ver Reportes', icon: '📊', to: '/Reportes', color: 'purple', id: 'quick-ver-reportes' }
]

export default function Dashboard () {
  const [stats, setStats] = useState(ESTADO_MOCK)
  const [clientes, setClientes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(UrlCustomer())
      .then(r => r.json())
      .then(data => {
        const lista = Array.isArray(data) ? data : []
        setClientes(lista.slice(0, 5))
        setStats(prev => ({
          ...prev,
          totalClientes: lista.length
        }))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="page-content">
      {/* ─── ENCABEZADO ──────────────────────────── */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>⚡ Panel de Control</h1>
          <p>Bienvenido al sistema de mantenimiento del taller</p>
        </div>
      </div>

      {/* ─── KPIs ────────────────────────────────── */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-icon blue">👥</div>
          <div className="stat-card-value">
            {loading ? <span className="skeleton" style={{ width: 60, height: 36, display: 'inline-block' }} /> : stats.totalClientes}
          </div>
          <div className="stat-card-label">Total Clientes</div>
          <div className="stat-card-trend up">↑ Registrados</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon orange">🔧</div>
          <div className="stat-card-value">—</div>
          <div className="stat-card-label">Equipos Activos</div>
          <div className="stat-card-trend up">En servicio</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon purple">🔬</div>
          <div className="stat-card-value">—</div>
          <div className="stat-card-label">Diagnósticos Pendientes</div>
          <div className="stat-card-trend down">Requieren atención</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-icon green">✅</div>
          <div className="stat-card-value">—</div>
          <div className="stat-card-label">Entregados este mes</div>
          <div className="stat-card-trend up">Completados</div>
        </div>
      </div>

      {/* ─── ACCESOS RÁPIDOS ─────────────────────── */}
      <div className="card" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div className="card-header">
          <h2>🚀 Acciones Rápidas</h2>
        </div>
        <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 'var(--spacing-md)' }}>
          {QuickActions.map(action => (
            <Link
              key={action.id}
              id={action.id}
              to={action.to}
              style={{ textDecoration: 'none' }}
            >
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--spacing-sm)',
                padding: 'var(--spacing-lg)',
                background: 'var(--clr-bg-elevated)',
                border: '1px solid var(--clr-border)',
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                transition: 'all var(--transition-normal)',
                textAlign: 'center'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'rgba(59,130,246,0.5)'
                e.currentTarget.style.transform = 'translateY(-3px)'
                e.currentTarget.style.boxShadow = 'var(--shadow-glow-blue)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--clr-border)'
                e.currentTarget.style.transform = 'none'
                e.currentTarget.style.boxShadow = 'none'
              }}>
                <span style={{ fontSize: 32 }}>{action.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--clr-text-primary)' }}>{action.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ─── ÚLTIMOS CLIENTES ────────────────────── */}
      <div className="card">
        <div className="card-header">
          <h2>👥 Clientes Recientes</h2>
          <Link to="/clientes" className="btn btn-outline btn-sm" id="ver-todos-clientes">Ver todos →</Link>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? (
            <div style={{ padding: 'var(--spacing-lg)' }}>
              {[1,2,3].map(i => (
                <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8, borderRadius: 'var(--radius-md)' }} />
              ))}
            </div>
          ) : clientes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">👥</div>
              <h3>Sin clientes registrados</h3>
              <p>Agrega tu primer cliente para comenzar</p>
              <Link to="/clientes" className="btn btn-primary" id="dash-agregar-cliente">Agregar Cliente</Link>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Teléfono</th>
                  <th>Categoría</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((cli, i) => (
                  <tr key={cli.id || i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' }}>
                        <div style={{
                          width: 32, height: 32,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #3b82f6, #f97316)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 14, fontWeight: 700, color: 'white', flexShrink: 0
                        }}>
                          {(cli.name || 'C').charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500, color: 'var(--clr-text-primary)' }}>{cli.name || '—'}</span>
                      </div>
                    </td>
                    <td>{cli.phone || cli.tel || '—'}</td>
                    <td>
                      <span className={`badge ${
                        cli.CategoryCostumer?.name === 'VIP' ? 'badge-cat-vip'
                        : cli.CategoryCostumer?.name === 'Regular' ? 'badge-cat-regular'
                        : 'badge-cat-nuevo'
                      }`}>
                        {cli.CategoryCostumer?.name || 'Nuevo'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  )
}
