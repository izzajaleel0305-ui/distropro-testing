const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// --- Companies API ---
app.get('/api/companies', (req, res) => {
    db.all('SELECT * FROM companies', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/companies', (req, res) => {
    const { name, contact, address } = req.body;
    db.run('INSERT INTO companies (name, contact, address) VALUES (?, ?, ?)', [name, contact, address], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

// --- Products API ---
app.get('/api/products', (req, res) => {
    const query = `
        SELECT p.*, c.name as company_name, cat.name as category_name
        FROM products p
        LEFT JOIN companies c ON p.company_id = c.id
        LEFT JOIN categories cat ON p.category_id = cat.id
    `;
    db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/products', (req, res) => {
    const { company_id, category_id, name, sku, fixed_price, variable_price, low_stock_threshold } = req.body;
    db.run(
        'INSERT INTO products (company_id, category_id, name, sku, fixed_price, variable_price, low_stock_threshold) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [company_id, category_id, name, sku, fixed_price, variable_price ? 1 : 0, low_stock_threshold],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        }
    );
});

// --- Salesmen API ---
app.get('/api/salesmen', (req, res) => {
    db.all('SELECT * FROM salesmen', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/salesmen', (req, res) => {
    const { unique_id, name, contact, address, commission_rate } = req.body;
    db.run(
        'INSERT INTO salesmen (unique_id, name, contact, address, commission_rate) VALUES (?, ?, ?, ?, ?)',
        [unique_id, name, contact, address, commission_rate],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        }
    );
});

// --- Shops API ---
app.get('/api/shops', (req, res) => {
    db.all('SELECT * FROM shops', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/shops', (req, res) => {
    const { name, address, contact, credit_limit } = req.body;
    db.run('INSERT INTO shops (name, address, contact, credit_limit) VALUES (?, ?, ?, ?)', [name, address, contact, credit_limit], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID });
    });
});

// --- Sales Processing ---
app.post('/api/sales', (req, res) => {
    const { salesman_id, shop_id, total_amount, paid_amount, items } = req.body;
    const balance = total_amount - paid_amount;
    const payment_status = balance <= 0 ? 'paid' : (paid_amount > 0 ? 'partial' : 'credit');

    db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        db.run(
            'INSERT INTO sales (salesman_id, shop_id, total_amount, paid_amount, balance, payment_status) VALUES (?, ?, ?, ?, ?, ?)',
            [salesman_id, shop_id, total_amount, paid_amount, balance, payment_status],
            function (err) {
                if (err) {
                    db.run('ROLLBACK');
                    return res.status(500).json({ error: err.message });
                }
                const saleId = this.lastID;

                // Insert items and update stock
                const stmt = db.prepare('INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)');
                const stockUpdate = db.prepare('UPDATE products SET quantity = quantity - ? WHERE id = ?');

                items.forEach(item => {
                    stmt.run(saleId, item.product_id, item.quantity, item.unit_price, item.quantity * item.unit_price);
                    stockUpdate.run(item.quantity, item.product_id);
                });

                stmt.finalize();
                stockUpdate.finalize();

                // Update shop credit
                db.run('UPDATE shops SET current_credit = current_credit + ? WHERE id = ?', [balance, shop_id]);

                db.run('COMMIT', (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ id: saleId, status: 'success' });
                });
            }
        );
    });
});

// --- Reports API ---
app.get('/api/reports/summary', (req, res) => {
    const period = req.query.period || 'daily'; // daily, weekly, monthly
    let dateFilter = "date(sale_date) = date('now')";
    if (period === 'weekly') dateFilter = "sale_date >= date('now', '-7 days')";
    if (period === 'monthly') dateFilter = "sale_date >= date('now', 'start of month')";

    const queries = {
        totalSales: `SELECT SUM(total_amount) as total FROM sales WHERE ${dateFilter}`,
        totalProfit: `SELECT SUM(s.total_amount - (SELECT SUM(i.quantity * p.fixed_price * 0.8) FROM sale_items i JOIN products p ON i.product_id = p.id WHERE i.sale_id = s.id)) as profit FROM sales s WHERE ${dateFilter}`,
        lowStock: `SELECT COUNT(*) as count FROM products WHERE quantity <= low_stock_threshold`,
        totalCredit: `SELECT SUM(balance) as total FROM sales WHERE balance > 0`
    };

    // Note: Simple mock logic for profit calculation (assuming 20% margin for demo)
    // In real app, you'd join with purchase history/cost per item.

    db.get(queries.totalSales, (err, sales) => {
        db.get(queries.totalProfit, (err, profit) => {
            db.get(queries.lowStock, (err, stock) => {
                db.get(queries.totalCredit, (err, credit) => {
                    res.json({
                        sales: sales?.total || 0,
                        profit: profit?.profit || 0,
                        lowStock: stock?.count || 0,
                        credit: credit?.total || 0
                    });
                });
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
