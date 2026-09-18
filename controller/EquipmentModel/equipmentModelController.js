import { Router } from 'express'
import EquipmentModel from '../../models/EquipmentModel.js'
import EquipmentType from '../../models/EquipmentType.js'
import Brand from '../../models/Brand.js'

const router = Router()

/**
 * GET /api/equipmentModel
 * Query params opcionales: ?typeId=1&brandId=4
 */
router.get('/equipmentModel', async (req, res) => {
  try {
    const { typeId, brandId } = req.query
    const where = {}
    if (typeId) where.equipmentTypeId = typeId
    if (brandId) where.brandId = brandId

    const models = await EquipmentModel.findAll({
      where,
      include: [
        {
          model: EquipmentType,
          as: 'equipmentType',
          attributes: ['id', 'name', 'description', 'photo'],
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'logo'],
        },
      ],
      order: [['id', 'DESC']],
    })

    res.json(models)
  } catch (error) {
    console.error('Error al obtener modelos:', error)
    res.status(500).json({ error: error.message })
  }
})

/**
 * GET /api/equipmentModel/:id
 */
router.get('/equipmentModel/:id', async (req, res) => {
  try {
    const model = await EquipmentModel.findByPk(req.params.id, {
      include: [
        {
          model: EquipmentType,
          as: 'equipmentType',
          attributes: ['id', 'name', 'description', 'photo'],
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'logo'],
        },
      ],
    })
    if (!model) return res.status(404).json({ error: 'Modelo no encontrado' })
    res.json(model)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/**
 * POST /api/equipmentModel
 */
router.post('/equipmentModel', async (req, res) => {
  try {
    const { name, equipmentTypeId, brandId } = req.body
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'El nombre del modelo es requerido' })
    }
    if (!equipmentTypeId) {
      return res.status(400).json({ error: 'El tipo de equipo es requerido' })
    }

    const newModel = await EquipmentModel.create({
      name: name.trim(),
      equipmentTypeId: parseInt(equipmentTypeId, 10),
      brandId: brandId ? parseInt(brandId, 10) : null,
    })

    res.status(201).json(newModel)
  } catch (error) {
    console.error('Error al crear modelo:', error)
    res.status(500).json({ error: error.message })
  }
})

/**
 * PUT /api/equipmentModel/:id
 */
router.put('/equipmentModel/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { name, equipmentTypeId, brandId } = req.body

    const model = await EquipmentModel.findByPk(id)
    if (!model) return res.status(404).json({ error: 'Modelo no encontrado' })

    if (name !== undefined) model.name = name.trim()
    if (equipmentTypeId !== undefined) model.equipmentTypeId = parseInt(equipmentTypeId, 10)
    if (brandId !== undefined) model.brandId = brandId ? parseInt(brandId, 10) : null

    await model.save()
    res.json(model)
  } catch (error) {
    console.error('Error al actualizar modelo:', error)
    res.status(500).json({ error: error.message })
  }
})

/**
 * DELETE /api/equipmentModel/:id
 */
router.delete('/equipmentModel/:id', async (req, res) => {
  try {
    const { id } = req.params
    const model = await EquipmentModel.findByPk(id)
    if (!model) return res.status(404).json({ error: 'Modelo no encontrado' })

    await model.destroy()
    res.json({ message: 'Modelo eliminado correctamente' })
  } catch (error) {
    console.error('Error al eliminar modelo:', error)
    res.status(500).json({ error: error.message })
  }
})

export default router
