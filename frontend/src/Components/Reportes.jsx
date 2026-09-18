import React, { useState, useEffect } from 'react'
import { UrlReportsStats } from '../Utils/Url'

const API_REPORTS = UrlReportsStats()

export default function Reportes () {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('operativo') // 'operativo', 'marcas', 'clientes', 'finanzas'
  const [filterPeriodo, setFilterPeriodo] = useState('todos') // 'hoy', 'semana', 'mes', 'todos'

  const fetchStats = () => {
    setLoading(true)
    fetch(API_REPORTS)
      .then(r => r.json())
      .then(stats => {
        setData(stats)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error cargando reportes:', err)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px', color: '#94a3b8' }}>
        <div style={{ fontSize: '36px', animation: 'spin 1s linear infinite' }}>⏳</div>
        <p style={{ marginTop: '16px', fontSize: '1.1rem' }}>Generando reportes del taller...</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div className="alert alert-error">No se pudieron cargar las estadísticas del taller.</div>
        <button className="btn btn-primary" onClick={fetchStats} style={{ marginTop: '16px' }}>
          Reintentar
        </button>
      </div>
    )
  }

  // Cálculos de métricas
  const totalEquipos = data.totalEquipos || 0
  const listos = data.estados?.find(e => e.estado === 'Listo' || e.estado === 'Entregado')?.count || 0
  const tasaExito = totalEquipos > 0 ? Math.round((listos / totalEquipos) * 100) : 0
  const urgentes = data.equiposUrgentes?.length || 0

  return (
    <div className="reportes-container" style={{ padding: 'var(--spacing-lg)', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* ─── ENCABEZADO Y ACCIONES ────────────────────────── */}
      <div className="reportes-header" style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>📊</span> Centro de Reportes & Analítica
          </h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted, #94a3b8)', fontSize: '0.9rem' }}>
            Métricas operativas, financieras y de rendimiento de taller en tiempo real
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={fetchStats}
            title="Refrescar datos"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            🔄 Actualizar
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handlePrint}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
          >
            🖨️ Imprimir Reporte
          </button>
        </div>
      </div>

      {/* ─── KPI CARDS ───────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px',
        marginBottom: '28px'
      }}>
        {/* KPI 1 */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.15), rgba(15, 23, 42, 0.8))',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          borderRadius: '12px',
          padding: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ color: '#94a3b8', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                Equipos Registrados
              </span>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '8px 0 0', color: '#fff' }}>
                {totalEquipos}
              </h2>
            </div>
            <div style={{ fontSize: '28px', background: 'rgba(56, 189, 248, 0.2)', padding: '10px', borderRadius: '10px' }}>
              🔧
            </div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#38bdf8' }}>
            Historial global en taller
          </div>
        </div>

        {/* KPI 2 */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(15, 23, 42, 0.8))',
          border: '1px solid rgba(52, 211, 153, 0.3)',
          borderRadius: '12px',
          padding: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ color: '#94a3b8', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                Ingresos Totales
              </span>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '8px 0 0', color: '#fff' }}>
                L. {data.totalIngresos?.toLocaleString('es-HN', { minimumFractionDigits: 2 })}
              </h2>
            </div>
            <div style={{ fontSize: '28px', background: 'rgba(52, 211, 153, 0.2)', padding: '10px', borderRadius: '10px' }}>
              💰
            </div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#34d399' }}>
            Servicios + Ventas
          </div>
        </div>

        {/* KPI 3 */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(15, 23, 42, 0.8))',
          border: '1px solid rgba(192, 132, 252, 0.3)',
          borderRadius: '12px',
          padding: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ color: '#94a3b8', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                Efectividad de Reparación
              </span>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '8px 0 0', color: '#fff' }}>
                {tasaExito}%
              </h2>
            </div>
            <div style={{ fontSize: '28px', background: 'rgba(192, 132, 252, 0.2)', padding: '10px', borderRadius: '10px' }}>
              🎯
            </div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#c084fc' }}>
            {listos} equipos reparados con éxito
          </div>
        </div>

        {/* KPI 4 */}
        <div style={{
          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(15, 23, 42, 0.8))',
          border: '1px solid rgba(248, 113, 113, 0.3)',
          borderRadius: '12px',
          padding: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ color: '#94a3b8', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>
                Atención Prioritaria
              </span>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '8px 0 0', color: '#fff' }}>
                {urgentes}
              </h2>
            </div>
            <div style={{ fontSize: '28px', background: 'rgba(248, 113, 113, 0.2)', padding: '10px', borderRadius: '10px' }}>
              ⚡
            </div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '13px', color: '#f87171' }}>
            En diagnóstico / Alta prioridad
          </div>
        </div>
      </div>

      {/* ─── PESTAÑAS DE NAVEGACIÓN ──────────────────────── */}
      <div style={{
        display: 'flex',
        gap: '8px',
        borderBottom: '1px solid var(--border-color, #333d52)',
        marginBottom: '24px',
        overflowX: 'auto',
        paddingBottom: '2px'
      }}>
        {[
          { id: 'operativo', label: '🛠️ Flujo Operativo' },
          { id: 'marcas',    label: '🏷️ Marcas & Dispositivos' },
          { id: 'clientes',  label: '👥 Clientes Frecuentes' },
          { id: 'finanzas',  label: '💳 Finanzas & Cobranza' }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 18px',
              border: 'none',
              background: 'transparent',
              color: activeTab === tab.id ? '#38bdf8' : 'var(--text-muted, #94a3b8)',
              fontWeight: activeTab === tab.id ? 700 : 500,
              fontSize: '14px',
              cursor: 'pointer',
              borderBottom: activeTab === tab.id ? '3px solid #38bdf8' : '3px solid transparent',
              transition: 'color 0.2s, border-color 0.2s',
              whiteSpace: 'nowrap'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ─── CONTENIDO DE PESTAÑAS ───────────────────────── */}

      {/* 1. FLUJO OPERATIVO */}
      {activeTab === 'operativo' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          
          {/* Estados de Equipos */}
          <div style={{
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '12px',
            padding: '20px'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>
              📌 Distribución por Estado de Reparación
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {data.estados?.map(st => {
                const pct = totalEquipos > 0 ? Math.round((st.count / totalEquipos) * 100) : 0
                const colors = {
                  'Recibido': '#38bdf8',
                  'En diagnóstico': '#fbbf24',
                  'En reparación': '#a855f7',
                  'Listo': '#34d399',
                  'Entregado': '#10b981'
                }
                const barColor = colors[st.estado] || '#0284c7'

                return (
                  <div key={st.estado}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                      <span style={{ fontWeight: 500 }}>{st.estado}</span>
                      <span style={{ color: '#94a3b8' }}>{st.count} equipos ({pct}%)</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: '4px', transition: 'width 0.5s' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Prioridades */}
          <div style={{
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '12px',
            padding: '20px'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>
              ⚡ Carga de Trabajo por Prioridad
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {data.prioridades?.map(pr => {
                const pct = totalEquipos > 0 ? Math.round((pr.count / totalEquipos) * 100) : 0
                const prColors = { 'Alta': '#ef4444', 'Media': '#f59e0b', 'Baja': '#10b981' }
                return (
                  <div key={pr.priority}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                      <span style={{ fontWeight: 600, color: prColors[pr.priority] || '#fff' }}>
                        Prioridad {pr.priority}
                      </span>
                      <span style={{ color: '#94a3b8' }}>{pr.count} ({pct}%)</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: prColors[pr.priority] || '#3b82f6', borderRadius: '4px' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Tabla de Equipos en Atención Urgente */}
          <div style={{
            gridColumn: '1 / -1',
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '12px',
            padding: '20px',
            overflowX: 'auto'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🔥</span> Equipos que Requieren Atención Inmediata
            </h3>

            {data.equiposUrgentes?.length === 0 ? (
              <p style={{ color: '#94a3b8', margin: 0 }}>No hay equipos pendientes de alta prioridad en este momento.</p>
            ) : (
              <table className="table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color, #333d52)', color: '#94a3b8', fontSize: '13px' }}>
                    <th style={{ padding: '10px' }}>Equipo</th>
                    <th style={{ padding: '10px' }}>Marca</th>
                    <th style={{ padding: '10px' }}>Cliente</th>
                    <th style={{ padding: '10px' }}>Estado</th>
                    <th style={{ padding: '10px' }}>Prioridad</th>
                    <th style={{ padding: '10px' }}>Ingreso</th>
                  </tr>
                </thead>
                <tbody>
                  {data.equiposUrgentes?.map(eq => (
                    <tr key={eq.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '14px' }}>
                      <td style={{ padding: '12px 10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {eq.photo ? (
                          <img
                            src={eq.photo}
                            alt=""
                            style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '6px' }}
                          />
                        ) : (
                          <div style={{ width: '36px', height: '36px', borderRadius: '6px', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            💻
                          </div>
                        )}
                        <span style={{ fontWeight: 600 }}>{eq.name}</span>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {eq.brandLogo && (
                            <img src={eq.brandLogo} alt="" style={{ width: '20px', height: '20px', objectFit: 'contain', background: '#fff', borderRadius: '3px', padding: '1px' }} />
                          )}
                          <span>{eq.brandName || 'Sin marca'}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 10px', color: '#cbd5e1' }}>{eq.clientName || 'Particular'}</td>
                      <td style={{ padding: '12px 10px' }}>
                        <span className={`badge ${eq.estado === 'Recibido' ? 'badge-info' : 'badge-warning'}`}>
                          {eq.estado}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px' }}>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 700,
                          background: eq.priority === 'Alta' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                          color: eq.priority === 'Alta' ? '#f87171' : '#fbbf24'
                        }}>
                          {eq.priority}
                        </span>
                      </td>
                      <td style={{ padding: '12px 10px', color: '#94a3b8', fontSize: '13px' }}>
                        {new Date(eq.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* 2. MARCAS Y DISPOSITIVOS */}
      {activeTab === 'marcas' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Marcas más frecuentes */}
          <div style={{
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '12px',
            padding: '20px'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🏷️</span> Marcas con Mayor Volumen en Taller
            </h3>

            {data.marcas?.length === 0 ? (
              <p style={{ color: '#94a3b8' }}>Aún no hay equipos asociados a marcas.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {data.marcas?.map(m => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '6px',
                        background: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '4px',
                        flexShrink: 0
                      }}>
                        {m.logo ? (
                          <img src={m.logo} alt={m.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                        ) : (
                          <span style={{ fontWeight: 700, color: '#0284c7' }}>{m.name.charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{m.name}</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>{m.count} {m.count === 1 ? 'equipo' : 'equipos'}</div>
                      </div>
                    </div>

                    <div style={{ width: '120px' }}>
                      <div style={{ textAlign: 'right', fontSize: '13px', fontWeight: 600, color: '#38bdf8', marginBottom: '4px' }}>
                        {m.percentage}%
                      </div>
                      <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px' }}>
                        <div style={{ height: '100%', width: `${m.percentage}%`, background: '#38bdf8', borderRadius: '3px' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tipos de Equipos */}
          <div style={{
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '12px',
            padding: '20px'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>💻</span> Tipos de Dispositivos Atendidos
            </h3>

            {data.tipos?.length === 0 ? (
              <p style={{ color: '#94a3b8' }}>No hay registros de tipos de equipos.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {data.tipos?.map(t => (
                  <div key={t.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                      <span style={{ fontWeight: 500 }}>{t.name}</span>
                      <span style={{ color: '#94a3b8' }}>{t.count} ({t.percentage}%)</span>
                    </div>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${t.percentage}%`, background: '#a855f7', borderRadius: '4px' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. CLIENTES FRECUENTES */}
      {activeTab === 'clientes' && (
        <div style={{
          background: 'var(--bg-card, #1a1f2c)',
          border: '1px solid var(--border-color, #333d52)',
          borderRadius: '12px',
          padding: '20px'
        }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>⭐</span> Top Clientes con Mayor Fidelidad en Taller
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {data.topClientes?.map((c, i) => (
              <div
                key={c.id}
                style={{
                  background: 'var(--bg-input, #0f172a)',
                  border: '1px solid var(--border-color, #333d52)',
                  borderRadius: '10px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px'
                }}
              >
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '18px'
                }}>
                  {c.fullName ? c.fullName.charAt(0).toUpperCase() : 'C'}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: '#fff', fontSize: '15px' }}>{c.fullName}</div>
                  <div style={{ fontSize: '13px', color: '#94a3b8' }}>📞 {c.phone || 'Sin teléfono'}</div>
                  <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 600, marginTop: '4px' }}>
                    🔧 {c.equipmentCount} {c.equipmentCount === 1 ? 'equipo traído' : 'equipos traídos'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. FINANZAS & COBRANZA */}
      {activeTab === 'finanzas' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          <div style={{
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '12px',
            padding: '24px'
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>
              💵 Desglose de Recaudación
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Cobros por Mantenimiento / Diagnósticos:</span>
                <span style={{ fontWeight: 700, color: '#34d399' }}>
                  L. {data.totalPagos?.toLocaleString('es-HN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                <span style={{ color: '#94a3b8' }}>Venta de Repuestos / Accesorios:</span>
                <span style={{ fontWeight: 700, color: '#38bdf8' }}>
                  L. {data.totalVentas?.toLocaleString('es-HN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '16px 12px',
                borderTop: '1px solid var(--border-color, #333d52)',
                fontSize: '1.1rem',
                fontWeight: 800,
                color: '#fff'
              }}>
                <span>Total Facturado:</span>
                <span style={{ color: '#10b981' }}>
                  L. {data.totalIngresos?.toLocaleString('es-HN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          <div style={{
            background: 'var(--bg-card, #1a1f2c)',
            border: '1px solid var(--border-color, #333d52)',
            borderRadius: '12px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📄</div>
            <h4 style={{ margin: '0 0 8px', color: '#fff' }}>Exportar Informe Contable</h4>
            <p style={{ color: '#94a3b8', fontSize: '14px', maxWidth: '300px', margin: '0 0 20px' }}>
              Genera una versión imprimible o guárdala en formato PDF para contabilidad y auditoría.
            </p>
            <button className="btn btn-primary" onClick={handlePrint} style={{ fontWeight: 600 }}>
              🖨️ Generar PDF del Informe
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
