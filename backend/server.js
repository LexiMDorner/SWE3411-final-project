const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = Number(process.env.PORT) || 3000;
const groupId = 1;

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pocket_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

const itemFields = `
  SELECT i.item_id, i.name, i.description, i.image_url,
         pl.name AS primary_location, s.name AS sublocation
  FROM item AS i
  JOIN primary_location AS pl ON i.loc_id = pl.loc_id
  LEFT JOIN sublocation AS s ON i.sub_id = s.sub_id
`;

app.get('/api/items', async (req, res) => {
    try {
        const [items] = await pool.execute(
            `${itemFields} WHERE pl.group_id = ? ORDER BY i.item_id`,
            [groupId],
        );
        res.json(items);
    } catch (error) {
        console.error('Failed to retrieve items:', error.message);
        res.status(500).json({ error: 'Failed to retrieve items' });
    }
});

app.get('/api/items/category/:category', async (req, res) => {
    const category = req.params.category.trim();
    if (!category) {
        return res.status(400).json({ error: 'Category is required' });
    }

    try {
        const [items] = await pool.execute(
            `${itemFields}
       WHERE pl.group_id = ?
         AND EXISTS (
           SELECT 1
           FROM item_category AS ic
           JOIN category AS c ON ic.cat_id = c.cat_id
           WHERE ic.item_id = i.item_id
             AND c.group_id = pl.group_id
             AND c.name = ?
         )
       ORDER BY i.item_id`,
            [groupId, category],
        );
        res.json(items);
    } catch (error) {
        console.error('Failed to retrieve items by category:', error.message);
        res.status(500).json({ error: 'Failed to retrieve items by category' });
    }
});

app.get('/api/items/name/:name', async (req, res) => {
    const name = req.params.name.trim();
    if (!name) {
        return res.status(400).json({ error: 'Item name is required' });
    }

    try {
        const [items] = await pool.execute(
            `${itemFields}
       WHERE pl.group_id = ? AND i.name = ?
       ORDER BY i.item_id`,
            [groupId, name],
        );
        res.json(items);
    } catch (error) {
        console.error('Failed to retrieve items by name:', error.message);
        res.status(500).json({ error: 'Failed to retrieve items by name' });
    }
});

app.listen(port, () => {
    console.log(`Inventory API listening on port ${port}`);
});