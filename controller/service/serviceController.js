import { Router } from 'express'
import * as service from './serviceQuerys.js'

const router = Router()

/* ******************
       Method GET
 *******************/
router.get('/service', async (req, res) => {
  try {
    const Result = await service.All()
    res.json(Result)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

router.get('/service/search', async (req, res) => {
  try {
    const search = req.query.search
    const Result = await service.search(search)
    res.json(Result)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

router.get('/service/:id', async (req, res) => {
  try {
    const id = req.params.id
    const Result = await service.Single(id)
    res.json(Result)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

/* ******************
       Method POST
 *******************/
router.post('/service', async (req, res) => {
  try {
    const newRow = await service.InsertData(req)
    res.json(newRow)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

/* ******************
       Method PUT
 *******************/
router.put('/service/:id', async (req, res) => {
  try {
    const id = req.params.id
    const updateRow = await service.Update(id, req)
    let Result
    if (updateRow) {
      Result = await service.Single(id)
    }

    res.json(Result)
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(403)

      res.send({ status: 'error', message: 'Costumer ya Existe' })
    } else {
      res.status(500)
      res.send({ status: 'error', message: error.message })
    }
  }
})
export default router
