const { query } = require('../config/db');

async function listColumns() {
    try {
        const tables = ['products', 'categories', 'sections'];
        for (const table of tables) {
            const res = await query(`
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = $1 
                ORDER BY ordinal_position
            `, [table]);
            console.log(`Columns for ${table}:`);
            res.rows.forEach(row => {
                console.log(`  - ${row.column_name} (${row.data_type})`);
            });
        }
        process.exit(0);
    } catch (err) {
        console.error('Error listing columns:', err);
        process.exit(1);
    }
}

listColumns();
