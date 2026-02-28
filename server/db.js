const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Companies
    db.run(`CREATE TABLE IF NOT EXISTS companies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        contact TEXT,
        address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Categories
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT
    )`);

    // Products
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id INTEGER,
        category_id INTEGER,
        name TEXT NOT NULL,
        sku TEXT UNIQUE,
        quantity INTEGER DEFAULT 0,
        fixed_price REAL,
        variable_price BOOLEAN DEFAULT 0,
        low_stock_threshold INTEGER DEFAULT 10,
        FOREIGN KEY(company_id) REFERENCES companies(id),
        FOREIGN KEY(category_id) REFERENCES categories(id)
    )`);

    // Salesmen
    db.run(`CREATE TABLE IF NOT EXISTS salesmen (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        unique_id TEXT UNIQUE,
        name TEXT NOT NULL,
        contact TEXT,
        address TEXT,
        commission_rate REAL DEFAULT 0,
        status TEXT DEFAULT 'active'
    )`);

    // Shops
    db.run(`CREATE TABLE IF NOT EXISTS shops (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        address TEXT,
        contact TEXT,
        credit_limit REAL DEFAULT 0,
        current_credit REAL DEFAULT 0
    )`);

    // Sales Records
    db.run(`CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        salesman_id INTEGER,
        shop_id INTEGER,
        total_amount REAL,
        paid_amount REAL,
        balance REAL,
        sale_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        payment_status TEXT, -- 'paid', 'partial', 'credit'
        FOREIGN KEY(salesman_id) REFERENCES salesmen(id),
        FOREIGN KEY(shop_id) REFERENCES shops(id)
    )`);

    // Sale Items
    db.run(`CREATE TABLE IF NOT EXISTS sale_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sale_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        unit_price REAL,
        subtotal REAL,
        FOREIGN KEY(sale_id) REFERENCES sales(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
    )`);

    // Purchases (Stock In)
    db.run(`CREATE TABLE IF NOT EXISTS purchases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        unit_cost REAL,
        total_cost REAL,
        purchase_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(company_id) REFERENCES companies(id),
        FOREIGN KEY(product_id) REFERENCES products(id)
    )`);

    // Payments (Shop Credit Tracking)
    db.run(`CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        shop_id INTEGER,
        sale_id INTEGER,
        amount_paid REAL,
        payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        payment_method TEXT,
        FOREIGN KEY(shop_id) REFERENCES shops(id),
        FOREIGN KEY(sale_id) REFERENCES sales(id)
    )`);

    console.log('Database initialized successfully.');
});

module.exports = db;
