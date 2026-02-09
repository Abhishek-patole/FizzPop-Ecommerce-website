const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
require('dotenv').config();

const createDummyUser = async () => {
    try {
        console.log('Creating dummy user...');

        const name = 'John Doe';
        const email = 'john@example.com';
        const password = 'password123';
        const role = 'user';
        const phone = '+1 555 0199';
        const address = '123 Main St, Springfield';

        // Check if user exists
        const check = await query('SELECT * FROM users WHERE email = $1', [email]);
        if (check.rows.length > 0) {
            console.log('Dummy user already exists.');
            process.exit(0);
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await query(
            'INSERT INTO users (name, email, password, role, phone, address, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [name, email, hashedPassword, role, phone, address, 'active']
        );

        console.log('Dummy user created successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error creating dummy user:', err);
        process.exit(1);
    }
};

createDummyUser();
