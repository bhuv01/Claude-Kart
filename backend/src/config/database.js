const { Pool } = require('pg');
const { logger } = require('./logger');

let pool;

async function connectDB() {
  pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'claudekart',
    user: process.env.DB_USER || 'claudekart',
    password: process.env.DB_PASSWORD || 'changeme',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  // Test connection
  const client = await pool.connect();
  logger.info('PostgreSQL connected', {
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
  });
  client.release();
  return pool;
}

function getPool() {
  if (!pool) throw new Error('Database not connected. Call connectDB() first.');
  return pool;
}

async function query(text, params) {
  const start = Date.now();
  const res = await getPool().query(text, params);
  const duration = Date.now() - start;
  logger.debug('DB query executed', { query: text.substring(0, 100), duration, rows: res.rowCount });
  return res;
}

module.exports = { connectDB, getPool, query };
