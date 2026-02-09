const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
require('dotenv').config();

const createMockUsers = async () => {
    try {
        console.log('Creating mock users...');

        const mockUsers = [
            { name: 'Alice Smith', email: 'alice@example.com', phone: '+1 555 1234', address: '456 Elm St, Gotham', status: 'active' },
            { name: 'Bob Jones', email: 'bob@example.com', phone: '+1 555 5678', address: '789 Oak Ave, Metropolis', status: 'suspended' },
            { name: 'Charlie Brown', email: 'charlie@example.com', phone: '+1 555 9012', address: '321 Pine Ln, Smallville', status: 'active' },
            { name: 'Diana Prince', email: 'diana@example.com', phone: '+1 555 3456', address: '101 Maple Dr, Star City', status: 'active' }
        ];

        const salt = await bcrypt.genSalt(10);
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, salt);

        for (const user of mockUsers) {
            // Check existence
            const check = await query('SELECT * FROM users WHERE email = $1', [user.email]);
            if (check.rows.length === 0) {
                await query(
                    'INSERT INTO users (name, email, password, role, phone, address, status) VALUES ($1, $2, $3, $4, $5, $6, $7)',
                    [user.name, user.email, hashedPassword, 'user', user.phone, user.address, user.status]
                );
                console.log(`Created user: ${user.name}`);
            } else {
                console.log(`User already exists: ${user.name}`);
            }
        }

        console.log('Mock users creation complete!');
        process.exit(0);
    } catch (err) {
        console.error('Error creating mock users:', err);
        process.exit(1);
    }
};

createMockUsers();
