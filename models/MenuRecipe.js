import { Sequelize, DataTypes } from 'sequelize'
import { sequelize } from '../db/connection.js'

const MenuRecipe = sequelize.define(
    'MenuRecipe',
    {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        Description: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        Tipo: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        Foto: {
            type: DataTypes.STRING(1000),
            allowNull: true,
        },
        Link: {
            type: DataTypes.STRING(1000),
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'MenuRecipe',
                timestamps: false,
        indexes: [
            {
                name: 'MenuRecipe',
                unique: true,
                fields: [{ name: 'id' }],
            },
        ],
    },
)
export default MenuRecipe
