import { Router } from 'express'
import Brand from '../../models/Brand.js'
import Equipment from '../../models/Equipment.js'
import { sequelize } from '../../db/connection.js'

const router = Router()

/**
 * GET /api/brands
 * Obtiene todas las marcas activas con conteo de equipos asociados
 */
router.get('/brands', async (req, res) => {
  try {
    const brands = await Brand.findAll({
      where: { status: 1 },
      order: [['name', 'ASC']]
    })

    // Contar equipos por marca
    const [counts] = await sequelize.query(`
      SELECT brandId, COUNT(*) as count 
      FROM equipment 
      WHERE brandId IS NOT NULL 
      GROUP BY brandId
    `)
    const countMap = {}
    counts.forEach(c => { countMap[c.brandId] = c.count })

    const result = brands.map(b => ({
      ...b.toJSON(),
      equipmentCount: countMap[b.id] || 0
    }))

    res.json(result)
  } catch (error) {
    console.error('Error al obtener marcas:', error)
    res.status(500).json({ error: error.message })
  }
})

/**
 * GET /api/brands/:id
 */
router.get('/brands/:id', async (req, res) => {
  try {
    const brand = await Brand.findByPk(req.params.id)
    if (!brand) return res.status(404).json({ error: 'Marca no encontrada' })
    res.json(brand)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/brands
 * Crea una nueva marca con logo opcional
 */
router.post('/brands', async (req, res) => {
  try {
    const { name, description, logo } = req.body
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'El nombre de la marca es requerido' })
    }

    const newBrand = await Brand.create({
      name: name.trim(),
      description: description ? description.trim() : null,
      logo: logo || null,
      status: 1
    })

    res.status(201).json(newBrand)
  } catch (error) {
    console.error('Error al crear marca:', error)
    res.status(500).json({ error: error.message })
  }
})

/**
 * PUT /api/brands/:id
 * Actualiza nombre, descripción o logo de la marca
 */
router.put('/brands/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { name, description, logo } = req.body

    const brand = await Brand.findByPk(id)
    if (!brand) return res.status(404).json({ error: 'Marca no encontrada' })

    if (name !== undefined) brand.name = name.trim()
    if (description !== undefined) brand.description = description ? description.trim() : null
    if (logo !== undefined) brand.logo = logo

    await brand.save()
    res.json(brand)
  } catch (error) {
    console.error('Error al actualizar marca:', error)
    res.status(500).json({ error: error.message })
  }
})

/**
 * DELETE /api/brands/:id
 * Desactiva la marca (soft delete) o elimina
 */
router.delete('/brands/:id', async (req, res) => {
  try {
    const { id } = req.params
    const brand = await Brand.findByPk(id)
    if (!brand) return res.status(404).json({ error: 'Marca no encontrada' })

    // Verificar si tiene equipos asignados
    const eqCount = await Equipment.count({ where: { brandId: id } })
    if (eqCount > 0) {
      // Si tiene equipos, marcamos como inactiva (status = 0)
      brand.status = 0
      await brand.save()
      return res.json({ message: `Marca desactivada (${eqCount} equipos asociados)`, softDeleted: true })
    }

    await brand.destroy()
    res.json({ message: 'Marca eliminada exitosamente' })
  } catch (error) {
    console.error('Error al eliminar marca:', error)
    res.status(500).json({ error: error.message })
  }
})

export default router
