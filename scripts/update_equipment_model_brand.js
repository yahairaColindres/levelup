import { sequelize } from '../db/connection.js';

async function run() {
  try {
    // 1. Verificar si existe brandId en equipment_model
    const [cols] = await sequelize.query("SHOW COLUMNS FROM equipment_model LIKE 'brandId'");
    if (cols.length === 0) {
      await sequelize.query('ALTER TABLE equipment_model ADD COLUMN brandId INT NULL');
      console.log('✅ Columna brandId agregada a equipment_model.');
    } else {
      console.log('ℹ️ Columna brandId ya existe en equipment_model.');
    }

    // 2. Asociar marcas a los modelos existentes
    // Obtener marcas
    const [brands] = await sequelize.query('SELECT id, name FROM C_CAT_MARCAS');
    const brandMap = {};
    brands.forEach(b => { brandMap[b.name.toLowerCase()] = b.id; });

    // Apple
    if (brandMap.apple) {
      await sequelize.query("UPDATE equipment_model SET brandId = ? WHERE name LIKE '%iPhone%' OR name LIKE '%iPad%' OR name LIKE '%MacBook%'", { replacements: [brandMap.apple] });
    }
    // Samsung
    if (brandMap.samsung) {
      await sequelize.query("UPDATE equipment_model SET brandId = ? WHERE name LIKE '%Samsung%' OR name LIKE '%Galaxy%'", { replacements: [brandMap.samsung] });
    }
    // Xiaomi
    if (brandMap.xiaomi) {
      await sequelize.query("UPDATE equipment_model SET brandId = ? WHERE name LIKE '%Xiaomi%' OR name LIKE '%Redmi%'", { replacements: [brandMap.xiaomi] });
    }
    // HP
    if (brandMap.hp) {
      await sequelize.query("UPDATE equipment_model SET brandId = ? WHERE name LIKE '%HP%' OR name LIKE '%Pavilion%' OR name LIKE '%DeskJet%'", { replacements: [brandMap.hp] });
    }
    // Dell
    if (brandMap.dell) {
      await sequelize.query("UPDATE equipment_model SET brandId = ? WHERE name LIKE '%Dell%' OR name LIKE '%Inspiron%' OR name LIKE '%Latitude%'", { replacements: [brandMap.dell] });
    }
    // Epson
    if (brandMap.epson) {
      await sequelize.query("UPDATE equipment_model SET brandId = ? WHERE name LIKE '%Epson%' OR name LIKE '%EcoTank%'", { replacements: [brandMap.epson] });
    }

    // Agregar modelos de impresoras para pruebas si no hay
    const [impresoraRows] = await sequelize.query("SELECT id FROM equipment_type WHERE name LIKE '%impresor%' LIMIT 1");
    if (impresoraRows.length > 0) {
      const impTypeId = impresoraRows[0].id;
      const [existingImpModels] = await sequelize.query("SELECT COUNT(*) as cnt FROM equipment_model WHERE equipmentTypeId = ?", { replacements: [impTypeId] });
      if (existingImpModels[0].cnt === 0) {
        const epsonId = brandMap.epson || null;
        const hpId = brandMap.hp || null;
        await sequelize.query(
          "INSERT INTO equipment_model (name, equipmentTypeId, brandId) VALUES (?, ?, ?), (?, ?, ?), (?, ?, ?)",
          { replacements: [
            'EcoTank L3250 Multifuncional', impTypeId, epsonId,
            'DeskJet Ink Advantage 2775', impTypeId, hpId,
            'LaserJet Pro M404dw', impTypeId, hpId
          ]}
        );
        console.log('✅ Modelos de prueba para Impresoras creados.');
      }
    }

    const [sample] = await sequelize.query("SELECT id, name, equipmentTypeId, brandId FROM equipment_model LIMIT 10");
    console.log('Muestra de modelos:', sample);
    process.exit(0);
  } catch (err) {
    console.error('💥 Error:', err);
    process.exit(1);
  }
}

run();
