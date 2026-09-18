import { Op } from 'sequelize'
import Costumer from '../../models/Costumer.js'
import Equipment from '../../models/Equipment.js'
import EquipmentType from '../../models/EquipmentType.js'
import Service from '../../models/service.js'
import Brand from '../../models/Brand.js'

export const All = async () => {
  let Result = []
  const data = await Equipment.findAll({
    include: [
      {
        model: Costumer,
        as: 'equipmentCostumer',
        attributes: ['name', 'id'],
      },
      {
        model: Service,
        as: 'equipmentService',
        attributes: ['description'],
      },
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

  if (data) {
    Result = data.map((d) => ({
      id: d.id,
      name: d.name || d.description,
      description: d.description,
      idservice: d.idservice,
      startdate: d.startdate,
      enddate: d.enddate,
      photo: d.photo,
      serviceDescription: d.equipmentService ? d.equipmentService.description : '',
      nameCostumer: d.equipmentCostumer ? d.equipmentCostumer.name : '',
      idCostumer: d.equipmentCostumer ? d.equipmentCostumer.id : null,
      Costumer: d.equipmentCostumer ? d.equipmentCostumer.toJSON() : null,
      idEquipmentType: d.idEquipmentType,
      descriptiontype: d.equipmentType ? (d.equipmentType.name || d.equipmentType.description) : '',
      equipmentTypeName: d.equipmentType?.name || '',
      equipmentTypePhoto: d.equipmentType?.photo || null,
      EquipmentType: d.equipmentType ? d.equipmentType.toJSON() : null,
      estado: d.estado,
      observacion: d.observacion,
      priority: d.priority,
      brandId: d.brand ? d.brand.id : d.brandId,
      brandName: d.brand ? d.brand.name : null,
      brandLogo: d.brand ? d.brand.logo : null,
      createdAt: d.createdAt,
    }))
  }
  return Result
}

export const Single = async (id) => {
  let Result = []
  const data = await Equipment.findAll({
    include: [
      {
        model: Costumer,
        as: 'equipmentCostumer',
        attributes: ['name', 'id'],
      },
      {
        model: Service,
        as: 'equipmentService',
        attributes: ['description'],
      },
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
    where: { id: id },
  })

  if (data) {
    Result = data.map((d) => ({
      id: d.id,
      name: d.name || d.description,
      description: d.description,
      idservice: d.idservice,
      startdate: d.startdate,
      enddate: d.enddate,
      photo: d.photo,
      serviceDescription: d.equipmentService ? d.equipmentService.description : '',
      nameCostumer: d.equipmentCostumer ? d.equipmentCostumer.name : '',
      idCostumer: d.equipmentCostumer ? d.equipmentCostumer.id : null,
      Costumer: d.equipmentCostumer ? d.equipmentCostumer.toJSON() : null,
      idEquipmentType: d.idEquipmentType,
      descriptiontype: d.equipmentType ? (d.equipmentType.name || d.equipmentType.description) : '',
      equipmentTypeName: d.equipmentType?.name || '',
      equipmentTypePhoto: d.equipmentType?.photo || null,
      EquipmentType: d.equipmentType ? d.equipmentType.toJSON() : null,
      estado: d.estado,
      observacion: d.observacion,
      priority: d.priority,
      brandId: d.brand ? d.brand.id : d.brandId,
      brandName: d.brand ? d.brand.name : null,
      brandLogo: d.brand ? d.brand.logo : null,
      createdAt: d.createdAt,
    }))
  }
  return Result
}

export const DateStart = async (startdate) => {
  let Result = []
  const data = await Equipment.findAll({
    include: [
      {
        model: Costumer,
        as: 'equipmentCostumer',
        attributes: ['name'],
      },
      {
        model: Service,
        as: 'equipmentService',
        attributes: ['description'],
      },
      {
        model: EquipmentType,
        as: 'equipmentType',
        attributes: ['id', 'name', 'description', 'photo'],
      },
    ],
    where: { startdate: startdate },
  })

  if (data) {
    Result = data.map((d) => ({
      id: d.id,
      name: d.name || d.description,
      description: d.description,
      idservice: d.idservice,
      startdate: d.startdate,
      enddate: d.enddate,
      photo: d.photo,
      serviceDescription: d.equipmentService ? d.equipmentService.description : '',
      nameCostumer: d.equipmentCostumer ? d.equipmentCostumer.name : '',
      idEquipmentType: d.idEquipmentType,
      descriptiontype: d.equipmentType ? (d.equipmentType.name || d.equipmentType.description) : '',
      equipmentTypeName: d.equipmentType?.name || '',
      equipmentTypePhoto: d.equipmentType?.photo || null,
      EquipmentType: d.equipmentType ? d.equipmentType.toJSON() : null,
      estado: d.estado,
      idCostumer: d.idCostumer,
      priority: d.priority,
    }))
  }
  return Result
}

export const search = (search) => {
  const Result = Equipment.findAll({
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
  const {
    name,
    description,
    idservice,
    startdate,
    admissionDate,
    enddate,
    photo,
    idCostumer,
    costumerId,
    estado,
    idEquipmentType,
    equipmentTypeId,
    priority,
    brandId,
  } = req.body

  const parsedCostumerId = (idCostumer || costumerId) ? parseInt(idCostumer || costumerId, 10) : null
  const parsedTypeId     = (idEquipmentType || equipmentTypeId) ? parseInt(idEquipmentType || equipmentTypeId, 10) : null
  const parsedBrandId    = brandId ? parseInt(brandId, 10) : null

  const newEquipment = Equipment.create({
    name: name || description || 'Sin nombre',
    description: description || name || '',
    idservice: idservice || null,
    startdate: startdate || admissionDate || new Date(),
    enddate: enddate || null,
    photo: photo || null,
    idCostumer: isNaN(parsedCostumerId) ? null : parsedCostumerId,
    estado: estado || 'Recibido',
    idEquipmentType: isNaN(parsedTypeId) ? null : parsedTypeId,
    priority: priority || 'Media',
    brandId: isNaN(parsedBrandId) ? null : parsedBrandId,
  })
  return newEquipment
}

export const Update = (id, req) => {
  const {
    description,
    idservice,
    startdate,
    enddate,
    photo,
    idCostumer,
    estado,
    idEquipmentType,
    observacion,
    priority,
    name,
    brandId,
  } = req.body

  const updateEquipment = Equipment.update(
    {
      description: description,
      idservice: idservice,
      startdate: startdate,
      enddate: enddate,
      photo: photo,
      idCostumer: idCostumer,
      estado: estado,
      idEquipmentType: idEquipmentType,
      observacion: observacion,
      priority: priority,
      name: name,
      brandId: brandId !== undefined ? (brandId ? parseInt(brandId, 10) : null) : undefined,
    },
    { where: { id: id } },
  )
  return updateEquipment
}
