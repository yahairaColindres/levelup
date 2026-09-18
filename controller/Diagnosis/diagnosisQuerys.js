import { Op } from 'sequelize'
import Diagnosis from '../../models/Diagnosis.js'
import Equipment from '../../models/Equipment.js'

export const All = async () => {
  let Result
  await Diagnosis.findAll({
    include: [
      {
        model: Equipment,
        as: 'equipment',
        attributes: ['description'],
      },
    ],
  }).then((data) => {
    if (data) {
      Result = data.map((data, index) => ({
        id: data.id,
        idEquipment: data.idEquipment,
        valor: data.valor,
        approximateTime: data.approximateTime,
        description: data.description,
        photo: data.photo,
        photo2: data.photo2,
        photo3: data.photo3,
        equipmentDescription: data.equipment ? data.equipment.description : '', // Campo de descripción de la categoría
      }))
    }
  })
  return Result
}

export const Single = async (id) => {
  let Result
  await Diagnosis.findAll({
    include: [
      {
        model: Equipment,
        as: 'equipment',
        attributes: ['description'],
      },
    ],
    where: { id: id },
  }).then((data) => {
    if (data) {
      Result = data.map((data, index) => ({
        id: data.id,
        idEquipment: data.idEquipment,
        valor: data.valor,
        approximateTime: data.approximateTime,
        description: data.description,
        photo: data.photo,
        photo2: data.photo2,
        photo3: data.photo3,
        equipmentDescription: data.equipment ? data.equipment.description : '', // Campo de descripción de la categoría
      }))
    }
  })
  return Result
}

export const search = async (search) => {
  let Result
  await Diagnosis.findAll({
    include: [
      {
        model: Equipment,
        as: 'equipment',
        attributes: ['description'],
      },
    ],
    where: { description: { [Op.like]: `%${search}%` } },
  }).then((data) => {
    if (data) {
      Result = data.map((data, index) => ({
        id: data.id,
        idEquipment: data.idEquipment,
        valor: data.valor,
        approximateTime: data.approximateTime,
        description: data.description,
        photo: data.photo,
        photo2: data.photo2,
        photo3: data.photo3,
        equipmentDescription: data.equipment ? data.equipment.description : '', // Campo de descripción de la categoría
      }))
    }
  })
  return Result
}

export const InsertData = (req) => {
  const { idEquipment, valor, description, approximateTime, photo, photo2, photo3 } = req.body
  const newDiagnosis = Diagnosis.create({
    idEquipment,
    valor,
    description,
    approximateTime,
    photo,
    photo2,
    photo3,
  })
  return newDiagnosis
}

export const Update = (id, req) => {
  const { idEquipment, valor, description, approximateTime, photo, photo2, photo3 } = req.body
  const UpdateRow = Diagnosis.update(
    {
      idEquipment,
      valor,
      description,
      approximateTime,
      photo,
      photo2,
      photo3,
    },
    {
      where: { id: id },
    },
  )
  return UpdateRow
}

export const byEquipment = async (id) => {
  let Result
  await Diagnosis.findAll({
    include: [
      {
        model: Equipment,
        as: 'equipment',
        attributes: ['description'],
      },
    ],
    where: { idEquipment: id },
  }).then((data) => {
    if (data) {
      Result = data.map((data, index) => ({
        id: data.id,
        idEquipment: data.idEquipment,
        valor: data.valor,
        approximateTime: data.approximateTime,
        description: data.description,
        equipmentDescription: data.equipment ? data.equipment.description : '', // Campo de descripción de la categoría
        method: 'PUT',
        photo: data.photo,
        photo2: data.photo2,
        photo3: data.photo3,
      }))
    }
  })
  return Result
}
