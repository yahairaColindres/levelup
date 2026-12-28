import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function migrate() {
  const dbUrl = process.argv[2] || process.env.DATABASE_URL;
  let config;
  let dbName;

  if (dbUrl) {
    const url = new URL(dbUrl);
    dbName = url.pathname.replace(/^\//, '') || 'levelup';
    config = {
      host: url.hostname,
      port: Number(url.port) || 4000,
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      multipleStatements: true,
      ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    };
  } else if (process.env.DB_HOST && process.env.DB_HOST !== 'localhost') {
    dbName = process.env.DB_NAME || 'levelup';
    config = {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 4000,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      multipleStatements: true,
      ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    };
  } else {
    console.error('❌ Especifica DATABASE_URL en .env o pásala como argumento:');
    console.error('   npm run db:migrate -- "mysql://<USERNAME>:<PASSWORD>@gateway01.us-east-1.prod.aws.tidbcloud.com:4000/levelup"');
    process.exit(1);
  }

  const dumpPath = path.resolve(process.cwd(), 'database_dump_levelup.sql');
  if (!fs.existsSync(dumpPath)) {
    console.error('❌ No se encontró database_dump_levelup.sql. Genera primero el dump local con: npm run db:export');
    process.exit(1);
  }

  console.log(`🔄 Conectando a TiDB Cloud (${config.host}:${config.port})...`);
  const conn = await mysql.createConnection(config);

  console.log(`🏗️ Asegurando base de datos '${dbName}'...`);
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  await conn.query(`USE \`${dbName}\`;`);

  console.log('📖 Leyendo database_dump_levelup.sql...');
  const rawSql = fs.readFileSync(dumpPath, 'utf8');
  const sql = rawSql.replace(/utf8mb4_0900_ai_ci/g, 'utf8mb4_unicode_ci');

  console.log('🚀 Ejecutando migración completa en TiDB Cloud...');
  await conn.query(sql);

  console.log('✅ Migración completada con éxito. Verificando tablas y conteos...');
  const [tables] = await conn.query('SHOW TABLES;');
  const tableKey = tables.length ? Object.keys(tables[0])[0] : null;
  const summary = [];

  for (const row of tables) {
    const tableName = row[tableKey];
    const [[{ total }]] = await conn.query(`SELECT COUNT(*) AS total FROM \`${tableName}\`;`);
    summary.push({ tabla: tableName, registros: total });
  }

  console.table(summary);
  await conn.end();
}

migrate().catch(err => {
  console.error('💥 Error durante la migración:', err.message);
  process.exit(1);
});
