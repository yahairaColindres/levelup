import { Router } from 'express'
import * as MenuRecipe from './RecipeQuery.js'

const router = Router()

/* ******************
       Method GET
 *******************/
router.get('/MenuRecipe', async (req, res) => {
    const Result = await MenuRecipe.All()
    res.json(Result)
})

router.get('/MenuRecipe/search', async (req, res) => {
    const search = req.query.search
    const Result = await MenuRecipe.search(search)
    res.json(Result)
})

router.get('/MenuRecipe/:id', async (req, res) => {
    const id = req.params.id
    const Result = await MenuRecipe.Single(id)
    res.json(Result)
})

router.get('/MenuRecipe2', async (req, res) => {
    const searchType = req.query.searchType; // Puedes cambiar el nombre del parámetro según tus preferencias
    const Result = await MenuRecipe.searchType();
    res.json(Result);
});

/* ******************
       Method POST
 *******************/

router.post('/MenuRecipe', async (req, res) => {
    try {
        const newRow = await MenuRecipe.InsertData(req)
        res.json(newRow)
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(403)

            res.send({ status: 'error', message: 'MenuRecipe ya Existe' })
        } else {
            res.status(500)
            res.send({ status: 'error', message: error.message })
        }
    }
})

/* ******************
       Method PUT
 *******************/
router.put('/MenuRecipe/:id', async (req, res) => {
    try {
        const id = req.params.id
        const updateRow = await MenuRecipe.Update(id, req)
        let Result
        if (updateRow) {
            Result = await MenuRecipe.Single(id)
        }

        res.json(Result)
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(403)

            res.send({ status: 'error', message: 'MenuRecipe ya Existe' })
        } else {
            res.status(500)
            res.send({ status: 'error', message: error.message })
        }
    }
})
export default router
