import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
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
import brandController from '../controller/Brand/brandController.js'
import reportsController from '../controller/Reports/reportsController.js'
import equipmentModelController from '../controller/EquipmentModel/equipmentModelController.js'
import { sequelize } from '../db/connection.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json({ limit: '20mb' }))
app.use(express.urlencoded({ extended: true, limit: '20mb' }))

// Health check para Render / Cloud uptime monitors
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'levelup',
    timestamp: new Date().toISOString()
  })
})

// Rutas de la API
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
app.use('/api', brandController)
app.use('/api', reportsController)
app.use('/api', equipmentModelController)

// Servir frontend compilado en producción
const frontendDist = path.join(__dirname, '../frontend/dist')
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist))
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'Endpoint no encontrado' })
    }
    return res.sendFile(path.join(frontendDist, 'index.html'))
  })
}

try {
  await sequelize.authenticate()
  console.log('✅ Conexión con base de datos establecida exitosamente.')
  await sequelize.sync()
  console.log('✅ Tablas sincronizadas correctamente en la base de datos.')
} catch (error) {
  console.error('⚠️ Advertencia en base de datos:', error.message)
}

// Middleware de manejo de errores de Express
app.use((err, req, res, next) => {
  console.error('💥 [EXPRESS ERROR HANDLER]:', err.message)
  res.status(500).json({ error: err.message || 'Error interno del servidor' })
})

// Prevenir caídas del proceso por excepciones o promesas rechazadas
process.on('uncaughtException', (err) => {
  console.error('💥 [CRASH PREVENTION] Uncaught Exception:', err.message)
})

process.on('unhandledRejection', (reason) => {
  console.error('💥 [CRASH PREVENTION] Unhandled Rejection:', reason?.message || reason)
})

// Keep-alive a la base de datos cada 4 minutos para evitar caídas de socket
setInterval(async () => {
  try {
    await sequelize.query('SELECT 1;')
  } catch (e) {
    console.warn('⚠️ [DB KEEPALIVE] Ping fallido:', e.message)
  }
}, 4 * 60 * 1000)

const port = process.env.PORT || 3001

app.listen(port, () => {
  console.log(`🚀 LevelUp Backend corriendo en el puerto ${port}`)
})

// Auto-ping para mantener Render despierto 24/7
const appUrl = process.env.RENDER_EXTERNAL_URL?.replace(/\/+$/, '')
if (appUrl) {
  setInterval(async () => {
    try {
      const res = await fetch(`${appUrl}/health`)
      if (res.ok) console.log('⏰ [AUTO-PING] Servidor activo (Render despierto)')
    } catch (e) {
      console.warn('⚠️ [AUTO-PING] Fallo ping interno:', e.message)
    }
  }, 10 * 60 * 1000)
}

