const { query } = require('../config/db');

async function checkSchema() {
    try {
        const res = await query(`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'products'
            ORDER BY ordinal_position
        `);
        console.log('Full schema for products table:');
        console.table(res.rows);
        process.exit(0);
    } catch (err) {
        console.error('Error checking schema:', err);
        process.exit(1);
    }
}

checkSchema();
