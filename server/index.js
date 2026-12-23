const express = require('express');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT;

app.get('/', (req, res) => {
  res.json({ message: 'Hello from SplitMate' });
});

app.get('/groups', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM groups');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load groups' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});