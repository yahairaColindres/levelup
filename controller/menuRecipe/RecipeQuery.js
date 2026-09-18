import MenuRecipe from '../../models/MenuRecipe.js'
import { Op } from 'sequelize'
export const All = () => {
    const Result = MenuRecipe.findAll()
    return Result
}

export const Single = (id) => {
    const Result = MenuRecipe.findOne({
        where: { id: id },
    })
    return Result
}

export const search = (search) => {
    const Result = MenuRecipe.findAll({
        where: { Description: { [Op.like]: `%${search}%` } },
    })
    return Result
}

export const searchType = () => {
    const result = MenuRecipe.findAll({
        where: { Tipo: { [Op.like]: `%guarnicion%` } },
    });
    return result;
}

export const InsertData = (req) => {
    const {
        Description,
        Foto,
        Link,
        Tipo } = req.body
    const newService = MenuRecipe.create({
        Description,
        Foto,
        Tipo,
        Link,
    })
    return newService
}

export const Update = (id, req) => {
    const { Description, Foto, Tipo, link } = req.body
    const UpdateRow = MenuRecipe.update(
        {
            Description,
            Foto,
            Tipo,
            Link,
        },
        {
            where: { id: id },
        },
    )
    return UpdateRow
}
