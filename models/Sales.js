import { DataTypes, Sequelize } from 'sequelize'
import { sequelize } from '../db/connection.js'
import EquipmentType from './EquipmentType.js'

const Sales = sequelize.define(
  'Sales',
  {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    idType: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'equipment_type',
        key: 'id',
      },
    },
    description: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    value: {
      type: DataTypes.DECIMAL(19, 4),
      allowNull: true,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    photo: {
      type: DataTypes.STRING(1000),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'Sales',
        timestamps: false,
    indexes: [
      {
        name: 'PK_Sales',
        unique: true,
        fields: [{ name: 'id' }],
      },
    ],
  },
)
Sales.belongsTo(EquipmentType, {
  foreignKey: 'idType',
  as: 'equipmentType',
})
export default Sales
