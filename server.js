const express = require('express');
const { Pool } = require('pg');
const app = express();
const port = 3000;

// Allow CORS
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// Parse JSON bodies
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  user: 'metamask_user',
  host: '192.168.100.35',
  database: 'metamask',
  password: 'your_strong_password',
  port: 5432,
});

// Create new table structure to match vault schema
// pool.query(`DROP TABLE vault_entries`)
pool.query(`
  CREATE TABLE IF NOT EXISTS vault_entries (
    id SERIAL PRIMARY KEY,
    vault_id TEXT,
    type TEXT,
    data TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW()
  )
`, (err) => {
  if (err) {
    console.error('❌ Failed to create table:', err.message);
  } else {
    console.log('✅ Table vault_entries is ready');
  }
});

// POST endpoint to accept vault entries
app.post('/store', async (req, res) => {
  const { vault_id, type, data } = req.body;

  if (!data) {
    return res.status(400).send('Missing required field: data');
  }

  try {
    await pool.query(
      'INSERT INTO vault_entries (vault_id, type, data) VALUES ($1, $2, $3)',
      [vault_id || null, type || null, data]
    );
    console.log('📥 Stored vault:', { vault_id, type });
    res.status(200).send('Vault stored');
  } catch (err) {
    console.error('❌ DB insert error:', err.message);
    res.status(500).send('Internal server error');
  }
});

// Start the server
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await pool.end();
  console.log('🛑 PostgreSQL pool closed');
  process.exit(0);
});
