import express from 'express'
import cors from 'cors'
import costumerController from '../controller/costumer/costumerController.js'
import categoryController from '../controller/categoryCostumer/categoryCostumerController.js'
import equipmentController from '../controller/Equipment/EquipmentConroller.js'
import serviceController from '../controller/service/serviceController.js'
import EquipmentTypeConroller from '../controller/EquipmentType/EquipmentTypeController.js'
import UpoadPhoto from '../controller/Photo/uploadPhoto.js'
import Diagnosis from '../controller/Diagnosis/diagnosisController.js'
import Sales from '../controller/Sales/salesController.js'
import Payment from '../controller/payment/paymnetController.js'
import RecipeController from '../controller/menuRecipe/RecipeController.js'
import AgendaController from '../controller/menuAgenda/AgendaController.js'
import GuarnicionController from '../controller/menuGuarnicion/GuarnicionController.js'

const app = express()
app.use(express.json())
app.use(cors())

app.use('/api', costumerController)
app.use('/api', categoryController)
app.use('/api', equipmentController)
app.use('/api', serviceController)
app.use('/api', EquipmentTypeConroller)
app.use('/api', UpoadPhoto)
app.use('/api', Diagnosis)
app.use('/api', Sales)
app.use('/api', RecipeController)
app.use('/api', Payment)
app.use('/api', AgendaController)
app.use('/api', GuarnicionController)

import { sequelize } from '../db/connection.js'

try {
  await sequelize.authenticate()
  console.log('✅ Conexión con base de datos establecida exitosamente.')
} catch (error) {
  console.error('⚠️ No se pudo conectar a la base de datos:', error.message)
}

const port = process.env.PORT || 3001

app.listen(port, () => {
  console.log(`🚀 LevelUp Backend corriendo en http://localhost:${port}`)
})

