import React, { useState } from 'react'
import { Link, useLocation, Outlet } from 'react-router-dom'

// Íconos SVG inline para no depender de iconos externos
const Icons = {
  dashboard: '🏠',
  clientes: '👥',
  equipos: '🔧',
  pagos: '💳',
  ventas: '🛒',
  reportes: '📊',
  toggle: '☰',
  close: '✕',
  zap: '⚡'
}

const menu = [
  {
    section: 'Principal',
    items: [
      { title: 'Dashboard', path: '/', icon: Icons.dashboard, id: 'nav-dashboard' },
    ]
  },
  {
    section: 'Gestión',
    items: [
      { title: 'Clientes',       path: '/clientes',      icon: Icons.clientes, id: 'nav-clientes' },
      { title: 'Equipos',        path: '/equipos',       icon: Icons.equipos,  id: 'nav-equipos' },
      { title: 'Mantenimiento',  path: '/mantenimiento', icon: '🛠️',          id: 'nav-mantenimiento' },
    ]
  },
  {
    section: 'Finanzas',
    items: [
      { title: 'Ventas', path: '/ventas', icon: Icons.ventas, id: 'nav-ventas' },
      { title: 'Pagos',  path: '/pagos',  icon: Icons.pagos,  id: 'nav-pagos'  },
    ]
  },
  {
    section: 'Análisis',
    items: [
      { title: 'Reportes', path: '/Reportes', icon: Icons.reportes, id: 'nav-reportes' },
    ]
  },
  {
    section: 'Sistema',
    items: [
      { title: 'Ajustes', path: '/ajustes', icon: '⚙️', id: 'nav-ajustes' },
    ]
  }
]

export default function MenuPrincipal () {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const path = location.pathname

  const toggleSidebar = () => setCollapsed(c => !c)

  const getPageTitle = () => {
    const all = menu.flatMap(s => s.items)
    const found = all.find(item =>
      item.path === path || (item.path !== '/' && path.startsWith(item.path))
    )
    return found ? found.title : 'Dashboard'
  }

  return (
    <div className="app-layout">
      {/* ─── SIDEBAR ─────────────────────────────────── */}
      <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">⚡</div>
          {!collapsed && (
            <div className="sidebar-logo-text">
              <h2>ElectroTaller</h2>
              <span>Sistema de Mantenimiento</span>
            </div>
          )}
        </div>

        {/* Navegación */}
        <nav className="sidebar-nav">
          {menu.map(section => (
            <div key={section.section}>
              {!collapsed && (
                <div className="sidebar-section-title">{section.section}</div>
              )}
              {section.items.map(item => (
                <Link
                  key={item.id}
                  id={item.id}
                  to={item.path}
                  className={`sidebar-nav-item${
                    (item.path === '/' ? path === '/' : path.startsWith(item.path))
                      ? ' active' : ''
                  }`}
                  title={collapsed ? item.title : undefined}
                >
                  <span className="sidebar-nav-icon">{item.icon}</span>
                  {!collapsed && (
                    <span className="sidebar-nav-text">{item.title}</span>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* Toggle */}
        <div className="sidebar-footer">
          <button
            id="sidebar-toggle"
            className="sidebar-toggle-btn"
            onClick={toggleSidebar}
            title={collapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            <span>{collapsed ? '→' : '←'}</span>
            {!collapsed && <span>Colapsar</span>}
          </button>
        </div>
      </aside>

      {/* ─── CONTENIDO PRINCIPAL ─────────────────────── */}
      <div className={`app-main-content${collapsed ? ' sidebar-collapsed' : ''}`}>

        {/* Topbar */}
        <header className={`topbar${collapsed ? ' sidebar-collapsed' : ''}`}>
          <div className="topbar-breadcrumb">
            <span>ElectroTaller</span>
            <span>›</span>
            <span>{getPageTitle()}</span>
          </div>
          <div className="topbar-actions">
            <span style={{ fontSize: '13px', color: 'var(--clr-text-muted)' }}>
              {new Date().toLocaleDateString('es-HN', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </span>
          </div>
        </header>

        {/* Outlet para las rutas hijas */}
        <Outlet />
      </div>
    </div>
  )
}
