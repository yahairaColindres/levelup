import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();

const sslConfig = {
  minVersion: 'TLSv1.2',
  rejectUnauthorized: true
};

const poolConfig = {
  max: 10,
  min: 0,
  acquire: 30000,
  idle: 10000,
  evict: 10000
};

const retryConfig = {
  max: 3
};

let sequelize;

if (process.env.DATABASE_URL) {
  // Para Render / TiDB Cloud Serverless con URL directa
  const url = new URL(process.env.DATABASE_URL);
  const useSsl = process.env.DB_SSL !== 'false';

  sequelize = new Sequelize(
    url.pathname.replace(/^\//, ''),
    decodeURIComponent(url.username),
    decodeURIComponent(url.password),
    {
      host: url.hostname,
      port: Number(url.port) || 4000,
      dialect: 'mysql',
      logging: false,
      pool: poolConfig,
      retry: retryConfig,
      dialectOptions: {
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000,
        connectTimeout: 20000,
        ...(useSsl ? { ssl: sslConfig } : {})
      }
    }
  );
} else {
  // Variables separadas (local o cloud con DB_SSL=true)
  const dialect = process.env.DB_DIALECT || 'mysql';
  const useSsl = process.env.DB_SSL === 'true' || process.env.DB_SSL === '1';

  if (dialect === 'mysql') {
    sequelize = new Sequelize(
      process.env.DB_NAME || 'electrotaller',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || 'admin',
      {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
        dialect: 'mysql',
        logging: false,
        pool: poolConfig,
        retry: retryConfig,
        dialectOptions: {
          enableKeepAlive: true,
          keepAliveInitialDelay: 10000,
          connectTimeout: 20000,
          ...(useSsl ? { ssl: sslConfig } : {})
        }
      }
    );
  } else {
    // MSSQL si se especifica en .env
    sequelize = new Sequelize({
      dialect: 'mssql',
      host: process.env.DB_HOST || '10.122.124.98',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 1433,
      database: process.env.DB_NAME || 'LevelUp',
      username: process.env.DB_USER || 'sa',
      password: process.env.DB_PASSWORD || 'Sqlubuntu20.04',
      logging: false,
      pool: poolConfig
    });
  }
}

// Evitar que errores de socket inactivo en el pool tumben el proceso Node
sequelize.addHook('afterConnect', (connection) => {
  if (connection && typeof connection.on === 'function') {
    connection.on('error', (err) => {
      console.error('⚠️ [DB POOL ERROR] Error inesperado en la conexión:', err.message);
    });
  }
});

if (sequelize.connectionManager?.pool && typeof sequelize.connectionManager.pool.on === 'function') {
  sequelize.connectionManager.pool.on('error', (err) => {
    console.error('⚠️ [DB POOL ERROR] Error inesperado en el pool:', err.message);
  });
}

export { sequelize };
