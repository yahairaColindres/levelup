import { Router } from 'express'
import * as MenuAgenda from './AgendaQuery.js'

const router = Router()

/* ******************
       Method GET
 *******************/
router.get('/MenuAgenda', async (req, res) => {
    const Result = await MenuAgenda.All()
    res.json(Result)
})

router.get('/MenuAgenda/search', async (req, res) => {
    const search = req.query.search
    const Result = await MenuAgenda.search(search)
    res.json(Result)
})

router.get('/MenuAgenda/:id', async (req, res) => {
    const id = req.params.id
    const Result = await MenuAgenda.Single(id)
    res.json(Result)
})

/* ******************
       Method POST
 *******************/

router.post('/MenuAgenda', async (req, res) => {
    try {
        const newRow = await MenuAgenda.InsertData(req)
        res.json(newRow)
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(403)

            res.send({ status: 'error', message: 'MenuAgenda ya Existe' })
        } else {
            res.status(500)
            res.send({ status: 'error', message: error.message })
        }
    }
})

/* ******************
       Method PUT
 *******************/
router.put('/MenuAgenda/:id', async (req, res) => {
    try {
        const id = req.params.id
        const updateRow = await MenuAgenda.Update(id, req)
        let Result
        if (updateRow) {
            Result = await MenuAgenda.Single(id)
        }

        res.json(Result)
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            res.status(403)

            res.send({ status: 'error', message: 'MenuAgenda ya Existe' })
        } else {
            res.status(500)
            res.send({ status: 'error', message: error.message })
        }
    }
})
export default router
