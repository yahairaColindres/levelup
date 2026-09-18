import { DataTypes, Sequelize } from 'sequelize'
import { sequelize } from '../db/connection.js'
import Costumer from './Costumer.js'
import EquipmentType from './EquipmentType.js'
import Service from './service.js'

const Equipment = sequelize.define(
  'Equipment',
  {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    idservice: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'service',
        key: 'id',
      },
    },
    startdate: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    enddate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    photo: {
      type: DataTypes.TEXT('medium'),
      allowNull: true,
    },
    idCostumer: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'costumerId',
    },
    idEquipmentType: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'equipmentTypeId',
    },
    estado: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    observacion: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    priority: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },
    brandId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'brandId',
    },
  },
  {
    sequelize,
    tableName: 'equipment',
    timestamps: true,
    indexes: [
      {
        name: 'PK_Equipment',
        unique: true,
        fields: [{ name: 'id' }],
      },
    ],
  },
)
Equipment.belongsTo(Service, {
  foreignKey: 'idservice',
  as: 'equipmentService',
})
Equipment.belongsTo(Costumer, {
  foreignKey: 'idCostumer',
  as: 'equipmentCostumer',
})
Equipment.belongsTo(EquipmentType, {
  foreignKey: 'idEquipmentType',
  as: 'equipmentType',
})

import Brand from './Brand.js'
Equipment.belongsTo(Brand, {
  foreignKey: 'brandId',
  as: 'brand',
})

export default Equipment
