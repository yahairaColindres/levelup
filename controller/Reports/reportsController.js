import { Router } from 'express'
import { sequelize } from '../../db/connection.js'

const router = Router()

/**
 * GET /api/reports/stats y /api/reports/dashboard
 * Resumen consolidado para el dashboard de reportes ejecutivos del taller
 */
const getReportsStatsHandler = async (req, res) => {
  try {
    // 1. Métricas generales de equipos
    const [totalEquiposRows] = await sequelize.query('SELECT COUNT(*) as total FROM equipment')
    const totalEquipos = totalEquiposRows[0]?.total || 0

    // 2. Equipos por estado
    const [estadosRows] = await sequelize.query(`
      SELECT IFNULL(NULLIF(estado, ''), 'Sin estado') as estado, COUNT(*) as count 
      FROM equipment 
      GROUP BY estado 
      ORDER BY count DESC
    `)

    // 3. Equipos por prioridad
    const [prioridadRows] = await sequelize.query(`
      SELECT IFNULL(NULLIF(priority, ''), 'Media') as priority, COUNT(*) as count 
      FROM equipment 
      GROUP BY priority 
      ORDER BY count DESC
    `)

    // 4. Equipos por marca (con logos)
    const [marcasRows] = await sequelize.query(`
      SELECT 
        m.id, 
        m.name, 
        m.logo, 
        COUNT(e.id) as count,
        ROUND((COUNT(e.id) * 100.0 / GREATEST(1, ?)), 1) as percentage
      FROM C_CAT_MARCAS m
      LEFT JOIN equipment e ON e.brandId = m.id
      GROUP BY m.id, m.name, m.logo
      HAVING count > 0
      ORDER BY count DESC
    `, { replacements: [totalEquipos] })

    // 5. Equipos por tipo de equipo
    const [tiposRows] = await sequelize.query(`
      SELECT 
        t.id, 
        t.name, 
        COUNT(e.id) as count,
        ROUND((COUNT(e.id) * 100.0 / GREATEST(1, ?)), 1) as percentage
      FROM equipment_type t
      LEFT JOIN equipment e ON e.equipmentTypeId = t.id
      GROUP BY t.id, t.name
      HAVING count > 0
      ORDER BY count DESC
    `, { replacements: [totalEquipos] })

    // 6. Finanzas: Total recaudado en pagos y ventas
    const [pagosRows] = await sequelize.query('SELECT IFNULL(SUM(value), 0) as totalPagos, COUNT(*) as countPagos FROM payment')
    const [ventasRows] = await sequelize.query('SELECT IFNULL(SUM(value), 0) as totalVentas, COUNT(*) as countVentas FROM sales')
    const totalIngresos = (parseFloat(pagosRows[0]?.totalPagos) || 0) + (parseFloat(ventasRows[0]?.totalVentas) || 0)

    // 7. Top Clientes con más equipos
    const [topClientesRows] = await sequelize.query(`
      SELECT 
        c.id, 
        c.name as fullName,
        c.phone,
        COUNT(e.id) as equipmentCount
      FROM costumer c
      LEFT JOIN equipment e ON e.costumerId = c.id
      GROUP BY c.id, c.name, c.phone
      ORDER BY equipmentCount DESC
      LIMIT 5
    `)

    // 8. Equipos de alta prioridad o recientes
    const [urgentesRows] = await sequelize.query(`
      SELECT 
        e.id, 
        e.name, 
        e.priority, 
        e.estado, 
        e.createdAt,
        e.photo,
        m.name as brandName,
        m.logo as brandLogo,
        c.name as clientName
      FROM equipment e
      LEFT JOIN C_CAT_MARCAS m ON e.brandId = m.id
      LEFT JOIN costumer c ON e.costumerId = c.id
      WHERE e.priority = 'Alta' OR e.estado IN ('Recibido', 'En diagnóstico')
      ORDER BY e.createdAt DESC
      LIMIT 10
    `)

    res.json({
      totalEquipos,
      totalIngresos,
      totalPagos: parseFloat(pagosRows[0]?.totalPagos) || 0,
      totalVentas: parseFloat(ventasRows[0]?.totalVentas) || 0,
      estados: estadosRows,
      prioridades: prioridadRows,
      marcas: marcasRows,
      tipos: tiposRows,
      topClientes: topClientesRows,
      equiposUrgentes: urgentesRows
    })
  } catch (error) {
    console.error('Error al generar reporte:', error)
    res.status(500).json({ error: error.message })
  }
}

router.get('/reports/stats', getReportsStatsHandler)
router.get('/reports/dashboard', getReportsStatsHandler)

router.get('/reports/brands', async (req, res) => {
  try {
    const [marcasRows] = await sequelize.query(`
      SELECT 
        m.id, 
        m.name, 
        m.logo, 
        COUNT(e.id) as count
      FROM C_CAT_MARCAS m
      LEFT JOIN equipment e ON e.brandId = m.id
      GROUP BY m.id, m.name, m.logo
      ORDER BY count DESC
    `)
    res.json(marcasRows)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
