import fs from 'fs';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function exportDump() {
  const dbName = process.env.DB_NAME || 'electrotaller';
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD ?? 'admin',
    database: dbName
  });

  const [tables] = await connection.query('SHOW FULL TABLES WHERE Table_type = "BASE TABLE";');
  if (!tables.length) {
    console.warn('⚠️ No se encontraron tablas en la base de datos local.');
    await connection.end();
    return;
  }

  const tableKey = Object.keys(tables[0])[0];

  let sqlDump = `-- Volcado de Base de Datos para LevelUp (${dbName})
-- Generado automáticamente para migración a TiDB Cloud Serverless
-- Fecha: ${new Date().toISOString()}

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

`;

  for (const row of tables) {
    const tableName = row[tableKey];
    console.log(`Exportando tabla: ${tableName}...`);

    // DDL normalizado para compatibilidad con TiDB Cloud
    const [[createRow]] = await connection.query(`SHOW CREATE TABLE \`${tableName}\`;`);
    const createSql = createRow['Create Table']
      .replace(/utf8mb4_0900_ai_ci/g, 'utf8mb4_unicode_ci');

    sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
    sqlDump += `${createSql};\n\n`;

    // Datos
    const [rows] = await connection.query(`SELECT * FROM \`${tableName}\`;`);
    if (rows.length > 0) {
      const colNames = Object.keys(rows[0]).map(c => `\`${c}\``).join(', ');
      sqlDump += `INSERT INTO \`${tableName}\` (${colNames}) VALUES\n`;
      const values = rows.map(r => {
        const cols = Object.values(r).map(v => {
          if (v === null || v === undefined) return 'NULL';
          if (typeof v === 'boolean') return v ? 1 : 0;
          if (typeof v === 'number') return v;
          if (Buffer.isBuffer(v)) return `0x${v.toString('hex')}`;
          if (v instanceof Date) return `'${v.toISOString().slice(0, 19).replace('T', ' ')}'`;
          if (typeof v === 'object') return `'${JSON.stringify(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
          return `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
        });
        return `(${cols.join(', ')})`;
      });
      sqlDump += `${values.join(',\n')};\n\n`;
    }
  }

  sqlDump += `SET FOREIGN_KEY_CHECKS = 1;\n`;

  fs.writeFileSync('database_dump_levelup.sql', sqlDump, 'utf8');
  console.log(`✅ Dump generado con éxito: database_dump_levelup.sql (${(sqlDump.length / 1024).toFixed(2)} KB)`);
  await connection.end();
}

exportDump().catch(err => {
  console.error('❌ Error generando dump:', err.message);
  process.exit(1);
});
