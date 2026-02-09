const { Pool } = require('pg');
require('dotenv').config();

// Database configuration from environment variables
const pool = new Pool({
    user: process.env.PG_USER || 'postgres',
    host: process.env.PG_HOST || 'localhost',
    database: process.env.PG_DATABASE || 'fizzflow_db',
    password: process.env.PG_PASSWORD,
    port: parseInt(process.env.PG_PORT) || 5432,
});

pool.on('connect', () => {
    console.log('✅ PostgreSQL connected successfully');
});

pool.on('error', (err) => {
    console.error('❌ Unexpected database error:', err);
});

// Export query function and pool
module.exports = {
    query: (text, params) => pool.query(text, params),
    pool,
};