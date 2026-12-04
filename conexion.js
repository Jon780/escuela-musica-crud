// Archivo de configuración de la conexión a MySQL
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'escuela_musica',
  waitForConnections: true,
  connectionLimit: 5,
  // Las bases de datos en la nube normalmente exigen conexión segura (SSL/TLS)
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2' } : undefined
});

module.exports = pool;
