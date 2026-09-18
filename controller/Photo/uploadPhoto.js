import { Router } from 'express';
import admin from 'firebase-admin';
import multer from 'multer';

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serviceAccountPath = path.resolve(__dirname, '../../utils/levelup-f944c-firebase-adminsdk-ms3n5-febaacf98c.json');
let serviceAccount = null;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  } catch (e) {
    console.warn('⚠️ Error parseando FIREBASE_SERVICE_ACCOUNT:', e.message);
  }
} else if (fs.existsSync(serviceAccountPath)) {
  try {
    serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
  } catch (e) {
    console.warn('⚠️ No se pudo cargar archivo de credenciales de Firebase:', e.message);
  }
}

if (serviceAccount && serviceAccount.project_id) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: 'levelup-f944c',
    });
  } catch (e) {
    console.warn('⚠️ Firebase Admin ya inicializado o error:', e.message);
  }
}

const storage = multer.memoryStorage()

const upload = multer({ storage: storage })

const router = Router()

router.post('/subirFoto', upload.single('image'),async  (req, res) => {
  try {
    const bucket = admin.storage().bucket();
    const file = bucket.file(req.file.originalname);
    const fileBuffer = req.file.buffer;

    await file.save(fileBuffer, {
      metadata: {
        contentType: req.file.mimetype,
      },
    });
    const fileUrl = `https://firebasestorage.googleapis.com/v0/b/levelup-f944c/o/${file.name}?alt=media&token=30cd87f2-4a89-46c6-9cac-25ad45c76549`;
    res.status(200).json({ message: 'Archivo subido correctamente. ' ,url:fileUrl });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al subir el archivo.' });
  }
})
export default router
