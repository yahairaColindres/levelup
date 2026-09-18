import fs from 'fs';
import mysql from 'mysql2/promise';

async function exportDump() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'admin',
    database: 'electrotaller'
  });

  const [tables] = await connection.query('SHOW FULL TABLES WHERE Table_type = "BASE TABLE";');
  const tableKey = Object.keys(tables[0])[0];

  let sqlDump = `-- Volcado de Base de Datos para LevelUp (ElectroTaller)
-- Generado automáticamente para migración a Cloud (TiDB Cloud / Aiven)
-- Fecha: ${new Date().toISOString()}

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

`;

  for (const row of tables) {
    const tableName = row[tableKey];
    console.log(`Exportando tabla: ${tableName}...`);

    // DDL
    const [[createRow]] = await connection.query(`SHOW CREATE TABLE \`${tableName}\`;`);
    sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
    sqlDump += `${createRow['Create Table']};\n\n`;

    // Data
    const [rows] = await connection.query(`SELECT * FROM \`${tableName}\`;`);
    if (rows.length > 0) {
      sqlDump += `INSERT INTO \`${tableName}\` VALUES\n`;
      const values = rows.map(r => {
        const cols = Object.values(r).map(v => {
          if (v === null || v === undefined) return 'NULL';
          if (typeof v === 'number') return v;
          if (v instanceof Date) return `'${v.toISOString().slice(0, 19).replace('T', ' ')}'`;
          if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'`;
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
  console.error('❌ Error generando dump:', err);
  process.exit(1);
});
