import { Sequelize, DataTypes } from 'sequelize'
import { sequelize } from '../db/connection.js'
import MenuRecipe from './MenuRecipe.js'

const MenuAgenda = sequelize.define(
    'MenuAgenda',
    {
        id: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        Dia: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        Receta: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },
        idRecipe: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
    },
    {
        sequelize,
        tableName: 'MenuAgenda',
                timestamps: false,
        indexes: [
            {
                name: 'MenuAgenda',
                unique: true,
                fields: [{ name: 'id' }],
            },
        ],
    },
)

MenuAgenda.belongsTo(MenuRecipe, {
    foreignKey: 'idRecipe',
    as: 'AgendaReceta',
})

export default MenuAgenda
