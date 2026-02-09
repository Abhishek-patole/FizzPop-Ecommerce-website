const { query, pool } = require('../config/db');
require('dotenv').config();

/**
 * Master Database Initialization Script
 * Runs all table creation scripts in the correct order
 */

const initDatabase = async () => {
    console.log('🚀 Starting database initialization...\n');

    try {
        // Test connection
        await pool.query('SELECT NOW()');
        console.log('✅ Database connection successful!\n');

        // 1. Create users table
        console.log('1️⃣ Creating users table...');
        await query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) DEFAULT 'user',
                phone VARCHAR(20),
                address TEXT,
                city VARCHAR(100),
                country VARCHAR(100),
                status VARCHAR(20) DEFAULT 'active',
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('   ✅ Users table ready\n');

        // 2. Create products table
        console.log('2️⃣ Creating products table...');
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
        
        // Create product indexes
        await query(`CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);`);
        await query(`CREATE INDEX IF NOT EXISTS idx_products_is_hidden ON products(is_hidden);`);
        await query(`CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);`);
        console.log('   ✅ Products table ready\n');

        // 3. Create categories table
        console.log('3️⃣ Creating categories table...');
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
        await query(`CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);`);
        console.log('   ✅ Categories table ready\n');

        // 4. Create sections table
        console.log('4️⃣ Creating sections table...');
        await query(`
            CREATE TABLE IF NOT EXISTS sections (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                type VARCHAR(50) NOT NULL CHECK (type IN ('featured', 'new-arrivals', 'best-sellers', 'categories', 'custom')),
                is_hidden BOOLEAN DEFAULT FALSE,
                display_order INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
        console.log('   ✅ Sections table ready\n');

        // 5. Create orders table
        console.log('5️⃣ Creating orders table...');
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
        console.log('   ✅ Orders table ready\n');

        // 6. Create order_items table
        console.log('6️⃣ Creating order_items table...');
        await query(`
            CREATE TABLE IF NOT EXISTS order_items (
                id SERIAL PRIMARY KEY,
                order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
                product_id INTEGER REFERENCES products(id) ON DELETE RESTRICT,
                quantity INTEGER NOT NULL CHECK (quantity > 0),
                price DECIMAL(10, 2) NOT NULL CHECK (price >= 0)
            );
        `);
        console.log('   ✅ Order items table ready\n');

        console.log('🎉 Database initialization completed successfully!');
        console.log('📊 All tables created with proper constraints and indexes.');
        
        process.exit(0);
    } catch (err) {
        console.error('❌ Database initialization failed:', err);
        process.exit(1);
    }
};

initDatabase();
