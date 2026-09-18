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
      { title: 'Marcas',         path: '/marcas',        icon: '🏷️',          id: 'nav-marcas' },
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
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const path = location.pathname

  const toggleSidebar = () => setCollapsed(c => !c)
  const toggleMobile = () => setMobileOpen(m => !m)
  const closeMobile = () => setMobileOpen(false)

  const getPageTitle = () => {
    const all = menu.flatMap(s => s.items)
    const found = all.find(item =>
      item.path === path || (item.path !== '/' && path.startsWith(item.path))
    )
    return found ? found.title : 'Dashboard'
  }

  return (
    <div className="app-layout">
      {/* ─── BACKDROP PARA CELULAR ──────────────────── */}
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      {/* ─── SIDEBAR ─────────────────────────────────── */}
      <aside className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>

        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">⚡</div>
          {(!collapsed || mobileOpen) && (
            <div className="sidebar-logo-text">
              <h2>ElectroTaller</h2>
              <span>Sistema de Mantenimiento</span>
            </div>
          )}
          {mobileOpen && (
            <button
              className="sidebar-close-btn"
              onClick={closeMobile}
              aria-label="Cerrar menú"
            >
              ✕
            </button>
          )}
        </div>

        {/* Navegación */}
        <nav className="sidebar-nav">
          {menu.map(section => (
            <div key={section.section}>
              {(!collapsed || mobileOpen) && (
                <div className="sidebar-section-title">{section.section}</div>
              )}
              {section.items.map(item => (
                <Link
                  key={item.id}
                  id={item.id}
                  to={item.path}
                  onClick={closeMobile}
                  className={`sidebar-nav-item${
                    (item.path === '/' ? path === '/' : path.startsWith(item.path))
                      ? ' active' : ''
                  }`}
                  title={collapsed && !mobileOpen ? item.title : undefined}
                >
                  <span className="sidebar-nav-icon">{item.icon}</span>
                  {(!collapsed || mobileOpen) && (
                    <span className="sidebar-nav-text">{item.title}</span>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        {/* Toggle en escritorio */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Botón hamburguesa visible en móviles */}
            <button
              className="mobile-hamburger-btn"
              onClick={toggleMobile}
              aria-label="Abrir menú de navegación"
            >
              ☰
            </button>
            <div className="topbar-breadcrumb">
              <span>ElectroTaller</span>
              <span>›</span>
              <span>{getPageTitle()}</span>
            </div>
          </div>
          <div className="topbar-actions">
            <span style={{ fontSize: '12px', color: 'var(--clr-text-muted)' }} className="hide-on-small-mobile">
              {new Date().toLocaleDateString('es-HN', {
                weekday: 'short', month: 'short', day: 'numeric'
              })}
            </span>
          </div>
        </header>

        {/* Outlet para las rutas hijas */}
        <div className="main-scrollable-area">
          <Outlet />
        </div>

        {/* ─── BARRA INFERIOR TÁCTIL PARA CELULAR ─────── */}
        <nav className="mobile-bottom-nav">
          <Link
            to="/"
            onClick={closeMobile}
            className={`bottom-nav-item ${path === '/' ? 'active' : ''}`}
          >
            <span className="bottom-nav-icon">🏠</span>
            <span className="bottom-nav-text">Inicio</span>
          </Link>
          <Link
            to="/clientes"
            onClick={closeMobile}
            className={`bottom-nav-item ${path.startsWith('/clientes') ? 'active' : ''}`}
          >
            <span className="bottom-nav-icon">👥</span>
            <span className="bottom-nav-text">Clientes</span>
          </Link>
          <Link
            to="/equipos"
            onClick={closeMobile}
            className={`bottom-nav-item ${path.startsWith('/equipos') ? 'active' : ''}`}
          >
            <span className="bottom-nav-icon">🔧</span>
            <span className="bottom-nav-text">Equipos</span>
          </Link>
          <Link
            to="/ventas"
            onClick={closeMobile}
            className={`bottom-nav-item ${path.startsWith('/ventas') ? 'active' : ''}`}
          >
            <span className="bottom-nav-icon">🛒</span>
            <span className="bottom-nav-text">Ventas</span>
          </Link>
          <button
            type="button"
            onClick={toggleMobile}
            className={`bottom-nav-item ${mobileOpen ? 'active' : ''}`}
          >
            <span className="bottom-nav-icon">☰</span>
            <span className="bottom-nav-text">Más</span>
          </button>
        </nav>
      </div>
    </div>
  )
}
