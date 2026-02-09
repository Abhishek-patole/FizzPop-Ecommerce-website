const { query } = require('../config/db');
const fs = require('fs');

async function checkTypes() {
    try {
        const res = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'products'
        `);
        console.log(JSON.stringify(res.rows, null, 2));
        fs.writeFileSync('product_column_types.json', JSON.stringify(res.rows, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkTypes();
