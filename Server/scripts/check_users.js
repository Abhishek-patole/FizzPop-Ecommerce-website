const { query } = require('../config/db');
require('dotenv').config();

const checkUsers = async () => {
    try {
        console.log('Checking users in database...');
        const res = await query('SELECT id, name, email, role FROM users');
        console.log('Users found:', res.rows.length);
        console.table(res.rows);
        process.exit(0);
    } catch (err) {
        console.error('Error checking users:', err);
        process.exit(1);
    }
};

checkUsers();
