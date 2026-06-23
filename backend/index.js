require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const { pool } = require('./src/db')

const app  = express()
const PORT = process.env.PORT || 5002

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '5mb' }))

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true, service: 'insaat-backend', db: 'connected', time: new Date().toISOString() })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET /api/veri              -> tüm key/value satırları
// GET /api/veri?key=projeler -> tek bir key
app.get('/api/veri', async (req, res) => {
  try {
    const { key } = req.query
    if (key) {
      const { rows } = await pool.query('SELECT key, value, updated_at FROM veri WHERE key = $1', [key])
      return res.json({ ok: true, data: rows[0] || null })
    }
    const { rows } = await pool.query('SELECT key, value, updated_at FROM veri')
    res.json({ ok: true, data: rows })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// POST /api/veri  body: [{ key, value, updated_at? }, ...] ya da tek obje
app.post('/api/veri', async (req, res) => {
  const rows = Array.isArray(req.body) ? req.body : [req.body]
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const row of rows) {
      await client.query(
        `INSERT INTO veri (key, value, updated_at)
         VALUES ($1, $2, COALESCE($3, NOW()))
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at`,
        [row.key, JSON.stringify(row.value ?? []), row.updated_at || null]
      )
    }
    await client.query('COMMIT')
    res.json({ ok: true })
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ ok: false, error: err.message })
  } finally {
    client.release()
  }
})

app.listen(PORT, () => {
  console.log(`✅  Insaat Backend  → http://localhost:${PORT}`)
  console.log(`📊  Health          → http://localhost:${PORT}/health`)
  console.log(`💾  Veri            → http://localhost:${PORT}/api/veri`)
})
