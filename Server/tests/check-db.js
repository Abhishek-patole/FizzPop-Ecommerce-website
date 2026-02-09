const { query } = require('../config/db');

async function checkDb() {
    try {
        console.log('Checking local database tables...');
        const res = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('Existing tables:', res.rows.map(r => r.table_name));
        process.exit(0);
    } catch (err) {
        console.error('Database connection error:', err.message);
        process.exit(1);
    }
}

checkDb();
