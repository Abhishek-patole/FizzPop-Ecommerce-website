const { query } = require('../config/db');
require('dotenv').config();

const updateUsersTable = async () => {
    try {
        console.log('Updating users table...');

        // Add new columns if they don't exist
        await query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
            ADD COLUMN IF NOT EXISTS address TEXT,
            ADD COLUMN IF NOT EXISTS city VARCHAR(100),
            ADD COLUMN IF NOT EXISTS country VARCHAR(100),
            ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active',
            ADD COLUMN IF NOT EXISTS notes TEXT;
        `);

        console.log('Users table updated successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error updating users table:', err);
        process.exit(1);
    }
};

updateUsersTable();
