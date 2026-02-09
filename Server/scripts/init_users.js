const { pool } = require('../config/db');

const createUsersTable = async () => {
    const queryText = `
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255),
            email VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    try {
        await pool.query(queryText);
        console.log("Users table created successfully");
        process.exit(0);
    } catch (err) {
        console.error("Error creating users table:", err);
        process.exit(1);
    }
};

createUsersTable();
