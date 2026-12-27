const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());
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

app.post('/groups', async (req, res) => {
    const { name, created_by } = req.body;
    if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Group name is required' });
    }

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const result = await client.query(
            'INSERT INTO groups (name, created_by) VALUES ($1, $2) RETURNING *',
            [name, created_by]
        );
        const group = result.rows[0];

        await client.query(
            'INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)',
            [group.id, created_by]
        );

        await client.query('COMMIT');
        res.status(201).json(group);
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Could not create group' });
    } finally {
        client.release();
    }
});

app.get('/groups/:id/expenses', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Group id must be a positive whole number' });
    }

    try {
        const result = await pool.query(
            `SELECT expenses.id, expenses.description, expenses.amount_cents,
                    expenses.expense_date::text AS expense_date, users.name AS paid_by_name
             FROM expenses
             JOIN users ON expenses.paid_by= users.id
             WHERE expenses.group_id = $1
             ORDER BY expenses.expense_date DESC`,
            [id]);

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not load expenses' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});