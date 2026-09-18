import { Router } from 'express'
import * as MenuGuarnicion from './GuarnicionQuery.js'

const router = Router()

/* ******************
       Method GET
 *******************/
router.get('/MenuGuarnicion', async (req, res) => {
    const Result = await MenuGuarnicion.All()
    res.json(Result)
})

/* router.get('/MenuGuarnicion/search', async (req, res) => {
    const search = req.query.search
    const Result = await MenuGuarnicion.search(search)
    res.json(Result)
})
 */
router.get('/MenuGuarnicion/:idDia', async (req, res) => {
    const idDia = req.params.idDia
    const Result = await MenuGuarnicion.SingleId(idDia)
    res.json(Result)
})

/* ******************
       Method POST
 *******************/

router.post('/MenuGuarnicion', async (req, res) => {
    try {
        const newRow = await MenuGuarnicion.InsertData(req)
        res.json(newRow)
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(403)

            res.send({ status: 'error', message: 'MenuGuarnicion ya Existe' })
        } else {
            res.status(500)
            res.send({ status: 'error', message: error.message })
        }
    }
})

/* ******************
       Method PUT
 *******************/
router.put('/MenuGuarnicion/:id', async (req, res) => {
    try {
        const id = req.params.id
        const updateRow = await MenuGuarnicion.Update(id, req)
        let Result
        if (updateRow) {
            Result = await MenuGuarnicion.SingleId(id)
        }

        res.json(Result)
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(403)

            res.send({ status: 'error', message: 'MenuGuarnicion ya Existe' })
        } else {
            res.status(500)
            res.send({ status: 'error', message: error.message })
        }
    }
})
export default router
