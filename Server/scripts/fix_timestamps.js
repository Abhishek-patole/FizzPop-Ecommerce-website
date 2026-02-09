const { query } = require('../config/db');
require('dotenv').config();

async function addTimestampColumns() {
    console.log('🔧 Adding timestamp columns to products table...');
    
    try {
        // Add created_at column
        await query(`
            ALTER TABLE products 
            ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);
        console.log('✅ created_at column added');

        // Add updated_at column
        await query(`
            ALTER TABLE products 
            ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);
        console.log('✅ updated_at column added');

        // Update existing rows to have timestamps
        await query(`
            UPDATE products 
            SET created_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
            WHERE created_at IS NULL OR updated_at IS NULL;
        `);
        console.log('✅ Existing rows updated with timestamps');

        console.log('✅ Migration completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    }
}

addTimestampColumns();
