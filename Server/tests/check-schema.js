const { query } = require('../config/db');
require('dotenv').config();

async function checkSchema() {
    try {
        const result = await query(`
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns 
            WHERE table_name = 'products' 
            ORDER BY ordinal_position
        `);

        console.log('📋 Products Table Schema:\n');
        console.log('Column Name          Data Type                      Nullable  Default');
        console.log('='.repeat(80));
        
        result.rows.forEach(col => {
            const name = col.column_name.padEnd(20);
            const type = col.data_type.padEnd(30);
            const nullable = (col.is_nullable === 'YES' ? 'YES' : 'NO ').padEnd(10);
            const def = col.column_default ? col.column_default.substring(0, 25) : 'none';
            console.log(`${name} ${type} ${nullable} ${def}`);
        });

        console.log('\n✅ Schema check complete');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
}

checkSchema();
