import fs from 'fs';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function migrate() {
  const dbUrl = process.env.DATABASE_URL || process.argv[2];
  if (!dbUrl) {
    console.error('❌ Por favor especifica DATABASE_URL en el archivo .env o como argumento:');
    console.error('   node scripts/migrate_to_cloud.js "mysql://<USER>:<PASS>@<HOST>:4000/<DB>"');
    process.exit(1);
  }

  console.log('🔄 Conectando a la base de datos en la nube...');
  const conn = await mysql.createConnection({
    uri: dbUrl,
    multipleStatements: true,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
  });

  console.log('📖 Leyendo database_dump_levelup.sql...');
  const sql = fs.readFileSync('database_dump_levelup.sql', 'utf8');

  console.log('🚀 Ejecutando volcado en la base de datos cloud...');
  await conn.query(sql);

  console.log('✅ Migración completada con éxito. Verificando tablas...');
  const [tables] = await conn.query('SHOW TABLES;');
  console.log(`🎉 Tablas migradas exitosamente (${tables.length} tablas):`);
  console.table(tables);

  await conn.end();
}

migrate().catch(err => {
  console.error('💥 Error durante la migración:', err.message);
  process.exit(1);
});
