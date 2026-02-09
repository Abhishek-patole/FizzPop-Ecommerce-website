const { query } = require('../config/db');

async function checkDefaults() {
    try {
        const res = await query(`
            SELECT column_name, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'products' 
            AND column_name IN ('is_hidden', 'is_featured', 'is_new')
        `);
        console.log('Column defaults for products:');
        console.log(JSON.stringify(res.rows, null, 2));
        process.exit(0);
    } catch (err) {
        console.error('Error checking defaults:', err);
        process.exit(1);
    }
}

checkDefaults();
