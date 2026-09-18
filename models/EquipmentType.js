import { Sequelize, DataTypes } from 'sequelize'
import { sequelize } from '../db/connection.js'

const EquipmentType = sequelize.define(
  'EquipmentType',
  {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    photo: {
      type: DataTypes.TEXT('medium'),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'equipment_type',
    timestamps: true,
    indexes: [
      {
        name: 'PK_EquipmentType',
        unique: true,
        fields: [{ name: 'id' }],
      },
    ],
  },
)
export default EquipmentType
