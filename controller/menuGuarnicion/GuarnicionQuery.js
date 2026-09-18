import MenuGuarnicion from '../../models/MenuGuarnicion.js'
import { Op } from 'sequelize'
import MenuRecipe from '../../models/MenuRecipe.js'/* 
export const All = () => {
    const Result = MenuGuarnicion.findAll(
        {
            include: {
                model: MenuRecipe,
                as: 'GuarnicionReceta',
                attributes: ['Foto'],
            },
        }
    )

    return Result

}

export const SingleId = (idDia) => {
    
    const Result = MenuGuarnicion.findAll({

        where: { idDia: idDia },
    })
    return Result
}
 */


export const SingleId = async (idDia) => {

    const result = await MenuGuarnicion.findAll({
        where: {
            idDia: idDia,
        },
        include: {
            model: MenuRecipe,
            as: 'MenuRecipe',
            attributes: ['Description', 'Foto'], // Agrega los campos que deseas obtener de MenuRecipe
        },
    });
    return result
}

export const InsertData = (req) => {
    const {
        idDia,
        idGuarnicion } = req.body
    const newService = MenuGuarnicion.create({
        idDia,
        idGuarnicion,
    })
    return newService
}

export const Update = (id, req) => {
    const { idGuarnicion } = req.body
    const UpdateRow = MenuGuarnicion.update(
        {
            idGuarnicion,
        },
        {
            where: { id: id },
        },
    )
    return UpdateRow
}
