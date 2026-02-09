const { query } = require('../config/db');
require('dotenv').config();

const createCategoriesTable = async () => {
    try {
        console.log('Creating categories table...');

        await query(`
            CREATE TABLE IF NOT EXISTS categories (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL UNIQUE,
                slug VARCHAR(255) NOT NULL UNIQUE,
                description TEXT,
                image TEXT,
                is_hidden BOOLEAN DEFAULT FALSE,
                display_order INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('✅ Categories table created successfully!');

        // Create indexes
        await query(`
            CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
        `);
        await query(`
            CREATE INDEX IF NOT EXISTS idx_categories_is_hidden ON categories(is_hidden);
        `);

        console.log('✅ Category indexes created successfully!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error creating categories table:', err);
        process.exit(1);
    }
};

createCategoriesTable();
