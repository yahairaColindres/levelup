import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();

let sequelize;

if (process.env.DATABASE_URL) {
  // Para TiDB Cloud / Producción con SSL
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'mysql',
    dialectOptions: {
      ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    },
    logging: false
  });
} else {
  // Local MySQL (electrotaller) por defecto
  const dialect = process.env.DB_DIALECT || 'mysql';
  if (dialect === 'mysql') {
    sequelize = new Sequelize(
      process.env.DB_NAME || 'electrotaller',
      process.env.DB_USER || 'root',
      process.env.DB_PASSWORD || 'admin',
      {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
        dialect: 'mysql',
        logging: false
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
      logging: false
    });
  }
}

export { sequelize };
