/******************************************************************************
   NAME:       C_CAT_MARCAS
   PURPOSE:    Catálogo de marcas de equipos con soporte de logotipo en miniatura

   REVISIONS:
   Ver        Date        Author                  Description
   ---------  ----------  ----------------------  ------------------------------------
   1.0        17/09/2026  yahairaColindres        Creación inicial del objeto.

   NOTES:
   - Categoría: C (Desarrollo propio)
   - Tipo: CAT (Catálogo)
******************************************************************************/

import { sequelize } from '../db/connection.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initMarcas() {
  try {
    // 1. Crear tabla C_CAT_MARCAS
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS C_CAT_MARCAS (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description VARCHAR(255) NULL,
        logo MEDIUMTEXT NULL,
        status TINYINT DEFAULT 1,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Tabla C_CAT_MARCAS verificada/creada.');

    // 2. Verificar o agregar brandId en equipment
    const [cols] = await sequelize.query("SHOW COLUMNS FROM equipment LIKE 'brandId'");
    if (cols.length === 0) {
      await sequelize.query("ALTER TABLE equipment ADD COLUMN brandId INT NULL");
      console.log('✅ Columna brandId agregada a tabla equipment.');
    } else {
      console.log('ℹ️ Columna brandId ya existe en equipment.');
    }

    // 3. Sembrar marcas con logos locales
    const [existing] = await sequelize.query('SELECT COUNT(*) as cnt FROM C_CAT_MARCAS');
    if (existing[0].cnt === 0) {
      const getBase64 = (relPath, mime) => {
        try {
          const full = path.resolve(__dirname, '..', relPath);
          if (fs.existsSync(full)) {
            const b64 = fs.readFileSync(full).toString('base64');
            return `data:${mime};base64,${b64}`;
          }
        } catch (e) {
          console.warn('Error leyendo', relPath, e.message);
        }
        return null;
      };

      const hpLogo = getBase64('HP.png', 'image/png');
      const dellLogo = getBase64('dellLogo.webp', 'image/webp');
      const appleLogo = getBase64('logoAppl.png', 'image/png');
      const samsungLogo = getBase64('logoSan.png', 'image/png');

      const initialBrands = [
        { name: 'HP', description: 'Hewlett-Packard Computadoras e Impresoras', logo: hpLogo },
        { name: 'Dell', description: 'Computadoras, Servidores y Laptops', logo: dellLogo },
        { name: 'Apple', description: 'iPhone, MacBook, iPad y accesorios', logo: appleLogo },
        { name: 'Samsung', description: 'Smartphones, Tablets, Monitores y TVs', logo: samsungLogo },
        { name: 'Lenovo', description: 'Laptops ThinkPad, IdeaPad y computadoras', logo: null },
        { name: 'Asus', description: 'Laptops ZenBook, ROG, tarjetas y placas', logo: null },
        { name: 'Acer', description: 'Laptops Aspire, Predator y monitores', logo: null },
        { name: 'Sony', description: 'PlayStation, Audio y Televisores Bravia', logo: null },
        { name: 'Xiaomi', description: 'Celulares Redmi, Xiaomi y gadgets', logo: null },
        { name: 'Epson', description: 'Impresoras EcoTank y multifuncionales', logo: null }
      ];

      for (const b of initialBrands) {
        await sequelize.query(
          'INSERT INTO C_CAT_MARCAS (name, description, logo, status) VALUES (?, ?, ?, 1)',
          { replacements: [b.name, b.description, b.logo] }
        );
      }
      console.log('✅ Marcas sembradas con logotipos base.');
    } else {
      console.log(`ℹ️ C_CAT_MARCAS ya cuenta con ${existing[0].cnt} registros.`);
    }

    // Actualizar el equipo existente para asociarle marca HP si está null
    await sequelize.query("UPDATE equipment SET brandId = 1 WHERE brandId IS NULL LIMIT 1");

    process.exit(0);
  } catch (err) {
    console.error('💥 Error inicializando C_CAT_MARCAS:', err);
    process.exit(1);
  }
}

initMarcas();
