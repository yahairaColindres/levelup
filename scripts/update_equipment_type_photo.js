import { sequelize } from '../db/connection.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  try {
    // 1. Agregar columna photo si no existe
    const [cols] = await sequelize.query("SHOW COLUMNS FROM equipment_type LIKE 'photo'");
    if (cols.length === 0) {
      await sequelize.query('ALTER TABLE equipment_type ADD COLUMN photo MEDIUMTEXT NULL');
      console.log('✅ Columna photo agregada a equipment_type.');
    } else {
      console.log('ℹ️ Columna photo ya existe en equipment_type.');
    }

    // 2. Cargar TELEVISOR.jpg e IMPRESORA.jpeg
    const getB64 = (rel, mime) => {
      try {
        const full = path.resolve(__dirname, '..', rel);
        if (fs.existsSync(full)) {
          return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
        }
      } catch (e) {
        console.warn(e.message);
      }
      return null;
    };

    const tvPhoto = getB64('TELEVISOR.jpg', 'image/jpeg');
    const impPhoto = getB64('IMPRESORA.jpeg', 'image/jpeg');

    if (tvPhoto) {
      await sequelize.query("UPDATE equipment_type SET photo = ? WHERE name LIKE '%televis%' OR name LIKE '%tv%'", { replacements: [tvPhoto] });
      console.log('✅ Foto de TELEVISOR asignada a tipos correspondientes.');
    }

    if (impPhoto) {
      await sequelize.query("UPDATE equipment_type SET photo = ? WHERE name LIKE '%impresor%'", { replacements: [impPhoto] });
      console.log('✅ Foto de IMPRESORA asignada a tipo Impresora.');
    }

    const [types] = await sequelize.query('SELECT id, name, LEFT(photo, 40) as photoSample FROM equipment_type');
    console.log('Tipos en base de datos:', types);
    process.exit(0);
  } catch (err) {
    console.error('💥 Error:', err);
    process.exit(1);
  }
}

run();
