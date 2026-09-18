import { DataTypes } from 'sequelize'
import { sequelize } from '../db/connection.js'

/**
 * Modelo para C_CAT_MARCAS
 * Categoría: C (Desarrollo propio)
 * Tipo: CAT (Catálogo)
 */
const Brand = sequelize.define(
  'Brand',
  {
    id: {
      autoIncrement: true,
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    logo: {
      type: DataTypes.TEXT('medium'),
      allowNull: true,
    },
    status: {
      type: DataTypes.TINYINT,
      defaultValue: 1,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'C_CAT_MARCAS',
    timestamps: true,
  }
)

export default Brand
