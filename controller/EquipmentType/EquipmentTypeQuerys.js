import EquipmentType from '../../models/EquipmentType.js'
import { Op } from 'sequelize'

export const All = async () => {
  let Result = await EquipmentType.findAll({ order: [['id', 'ASC']] })
  return Result
}

export const Single = async (id) => {
  let Result = await EquipmentType.findByPk(id)
  return Result
}

export const search = (search) => {
  const Result = EquipmentType.findAll({
    where: {
      [Op.or]: [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ],
    },
  })
  return Result
}

export const InsertData = (req) => {
  const { name, description, photo } = req.body
  const newEquipmentType = EquipmentType.create({
    name: name || description || 'Tipo sin nombre',
    description: description || name || '',
    photo: photo || null,
  })
  return newEquipmentType
}

export const Update = (id, req) => {
  const { name, description, photo } = req.body
  const fields = {}
  if (name !== undefined) fields.name = name
  if (description !== undefined) fields.description = description
  if (photo !== undefined) fields.photo = photo

  const UpdateRow = EquipmentType.update(fields, {
    where: { id: id },
  })
  return UpdateRow
}

export const Delete = (id) => {
  return EquipmentType.destroy({ where: { id: id } })
}
