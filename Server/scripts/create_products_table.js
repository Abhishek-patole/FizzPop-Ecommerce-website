const { query } = require('../config/db');
require('dotenv').config();

const createProductsTable = async () => {
    try {
        console.log('Creating products table...');

        await query(`
            CREATE TABLE IF NOT EXISTS products (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
                original_price DECIMAL(10, 2) CHECK (original_price >= 0),
                image TEXT,
                category VARCHAR(100),
                flavor VARCHAR(100),
                size VARCHAR(50),
                stock INTEGER DEFAULT 0 CHECK (stock >= 0),
                rating DECIMAL(2, 1) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
                reviews INTEGER DEFAULT 0 CHECK (reviews >= 0),
                is_new BOOLEAN DEFAULT FALSE,
                is_featured BOOLEAN DEFAULT FALSE,
                is_hidden BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('✅ Products table created successfully!');

        // Create index for frequently queried columns
        await query(`
            CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
        `);
        await query(`
            CREATE INDEX IF NOT EXISTS idx_products_is_hidden ON products(is_hidden);
        `);
        await query(`
            CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);
        `);

        console.log('✅ Product indexes created successfully!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error creating products table:', err);
        process.exit(1);
    }
};

createProductsTable();
