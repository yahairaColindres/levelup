import { DataTypes } from 'sequelize'
import { sequelize } from '../db/connection.js'
import EquipmentType from './EquipmentType.js'
import Brand from './Brand.js'

const EquipmentModel = sequelize.define(
  'EquipmentModel',
  {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    equipmentTypeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    brandId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'equipment_model',
    timestamps: true,
  }
)

EquipmentModel.belongsTo(EquipmentType, {
  foreignKey: 'equipmentTypeId',
  as: 'equipmentType',
})

EquipmentModel.belongsTo(Brand, {
  foreignKey: 'brandId',
  as: 'brand',
})

export default EquipmentModel
