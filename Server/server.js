const express = require('express');
const cors = require('cors');
const { pool } = require('./config/db');
const { apiLimiter, authLimiter } = require('./middleware/rateLimitMiddleware');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' })); // Limit payload size
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware (development only)
if (process.env.NODE_ENV === 'development') {
    app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
        next();
    });
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Apply rate limiting (disabled in development by default)
// Uncomment to enable rate limiting in development
// app.use('/api/auth', authLimiter);
if (process.env.NODE_ENV === 'production') {
    app.use('/api', apiLimiter);
    console.log('✅ Rate limiting enabled for production');
} else {
    console.log('⚠️  Rate limiting disabled in development mode');
}

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/sections', require('./routes/sectionRoutes'));
app.use('/api/theme', require('./routes/themeRoutes'));
app.use('/api/customers', require('./routes/customerRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Database connection test
async function testDbConnection() {
    try {
        await pool.query('SELECT NOW()');
        console.log('✅ Database connection successful!');
    } catch (err) {
        console.error('❌ DATABASE CONNECTION ERROR');
        console.error('Details:', err.message);
        console.error('Please check your database credentials and ensure PostgreSQL is running.');
    }
}

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    testDbConnection();
});

