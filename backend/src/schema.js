require('dotenv').config()
const { pool } = require('./db')

const SCHEMA = `
CREATE TABLE IF NOT EXISTS veri (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
`

async function migrate() {
  const client = await pool.connect()
  try {
    console.log('Şema oluşturuluyor...')
    await client.query(SCHEMA)
    console.log('✅ Şema başarıyla oluşturuldu')
  } finally {
    client.release()
    await pool.end()
  }
}

migrate().catch((err) => {
  console.error('Şema hatası:', err.message)
  process.exitCode = 1
})
