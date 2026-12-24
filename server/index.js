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

app.get('/groups/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: 'Group id must be a positive whole number' });
        }
        const result = await pool.query('SELECT * FROM groups WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Group not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not load group' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});