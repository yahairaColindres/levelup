import MenuAgenda from '../../models/menuAgenda.js'
import { Op } from 'sequelize'
import MenuRecipe from '../../models/MenuRecipe.js'

export const All = () => {
    const Result = MenuAgenda.findAll(
        {
            include: {
                model: MenuRecipe,
                as: 'AgendaReceta',
                attributes: ['Foto'],
            },
        }
    )
    return Result
}

export const Single = (id) => {
    const Result = MenuAgenda.findOne({
        where: { id: id },
    })
    return Result
}

export const search = (search) => {
    const Result = MenuAgenda.findAll({
        where: { Receta: { [Op.like]: `%${search}%` } },
    })
    return Result
}

export const InsertData = (req) => {
    const { Receta, idRecipe } = req.body
    const newService = MenuAgenda.create({
        Receta, idRecipe
    })
    return newService
}

export const Update = (id, req) => {
    const { Receta, idRecipe } = req.body
    const UpdateRow = MenuAgenda.update(
        {

            Receta, idRecipe

        },
        {
            where: { id: id },
        },
    )
    return UpdateRow
}
