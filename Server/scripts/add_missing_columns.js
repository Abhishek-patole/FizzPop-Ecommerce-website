const { query } = require('../config/db');

async function migrate() {
    console.log('🚀 Starting migration: adding missing columns to products table...');
    try {
        // Add ingredients column
        console.log('Adding ingredients column...');
        await query(`
            ALTER TABLE products 
            ADD COLUMN IF NOT EXISTS ingredients TEXT[] DEFAULT '{}';
        `);

        // Add nutrition_facts column
        console.log('Adding nutrition_facts column...');
        await query(`
            ALTER TABLE products 
            ADD COLUMN IF NOT EXISTS nutrition_facts JSONB DEFAULT '{}';
        `);

        console.log('✅ Migration completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Migration failed:', err.message);
        process.exit(1);
    }
}

migrate();
