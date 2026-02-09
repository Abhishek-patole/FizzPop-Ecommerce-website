const { query } = require('../config/db');
require('dotenv').config();

const createOrderTables = async () => {
    try {
        console.log('Creating Orders tables...');

        // 1. Create orders table
        await query(`
            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                total_amount DECIMAL(10, 2) NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                shipping_address TEXT NOT NULL,
                payment_method VARCHAR(50) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log(' - orders table created');

        // 2. Create order_items table
        await query(`
            CREATE TABLE IF NOT EXISTS order_items (
                id SERIAL PRIMARY KEY,
                order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
                product_id INTEGER NOT NULL, -- Logical reference to products table
                quantity INTEGER NOT NULL,
                price DECIMAL(10, 2) NOT NULL
            );
        `);
        console.log(' - order_items table created');

        process.exit(0);
    } catch (err) {
        console.error('Error creating order tables:', err);
        process.exit(1);
    }
};

createOrderTables();
