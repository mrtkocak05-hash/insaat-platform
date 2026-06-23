const { Pool } = require('pg')

// Neon/bulut Postgres tek bir DATABASE_URL ile SSL gerektirir; yerel geliştirmede
// ayrı DB_HOST/DB_PORT/... değişkenleri ve SSL'siz bağlantı kullanılır.
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    })
  : new Pool({
      host:     process.env.DB_HOST     || 'localhost',
      port:     parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME     || 'insaat',
      user:     process.env.DB_USER     || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })

pool.on('error', (err) => {
  console.error('PostgreSQL pool hatası:', err.message)
})

module.exports = { pool }
