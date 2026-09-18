import { Sequelize, DataTypes } from 'sequelize'
import { sequelize } from '../db/connection.js'
import MenuRecipe from './MenuRecipe.js'

const MenuGuarnicion = sequelize.define(
    'MenuGuarnicion',
    {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        idDia: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        idGuarnicion: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },

    },
    {
        sequelize,
        tableName: 'MenuGuarnicion',
                timestamps: false,
        indexes: [
            {
                name: 'MenuGuarnicion',
                unique: true,
                fields: [{ name: 'id' }],
            },
        ],
    },
)


MenuGuarnicion.belongsTo(MenuRecipe, {
    foreignKey: 'idGuarnicion',
    as: 'MenuRecipe',
})

export default MenuGuarnicion
