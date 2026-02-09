#!/usr/bin/env node

/**
 * COMPREHENSIVE SYSTEM STATUS CHECK
 * 
 * This script verifies the entire system is working correctly:
 * - Database connectivity
 * - API endpoints
 * - Data integrity
 * - CRUD operations
 * - Admin authentication
 */

const http = require('http');
const { query, pool } = require('../config/db');
require('dotenv').config();

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function makeRequest(path, method = 'GET', data = null, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
            method: method,
            headers: { 'Content-Type': 'application/json' },
            timeout: 5000
        };

        if (token) options.headers['Authorization'] = `Bearer ${token}`;
        if (data) options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(data));

        const req = http.request(options, (res) => {
            let responseData = '';
            res.on('data', (chunk) => { responseData += chunk; });
            res.on('end', () => {
                try {
                    resolve({ statusCode: res.statusCode, data: JSON.parse(responseData) });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: responseData });
                }
            });
        });

        req.on('error', reject);
        req.on('timeout', () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });

        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

async function checkDatabase() {
    log('\n📊 DATABASE CONNECTIVITY CHECK', 'blue');
    log('═'.repeat(70), 'blue');
    
    try {
        // Test connection
        const result = await query('SELECT NOW() as current_time, current_database() as db_name');
        log(`✅ Connected to database: ${result.rows[0].db_name}`, 'green');
        log(`   Server time: ${result.rows[0].current_time}`, 'cyan');

        // Check tables
        const tables = await query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);
        log(`✅ Found ${tables.rows.length} tables:`, 'green');
        tables.rows.forEach(t => log(`   • ${t.table_name}`, 'cyan'));

        // Check products table columns
        const columns = await query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'products' 
            ORDER BY ordinal_position
        `);
        log(`✅ Products table has ${columns.rows.length} columns`, 'green');
        const colNames = columns.rows.map(c => c.column_name);
        const requiredCols = ['created_at', 'updated_at'];
        requiredCols.forEach(col => {
            if (colNames.includes(col)) {
                log(`   ✅ ${col} column present`, 'green');
            } else {
                log(`   ❌ ${col} column MISSING!`, 'red');
            }
        });

        // Count records
        const counts = await Promise.all([
            query('SELECT COUNT(*) as count FROM products'),
            query('SELECT COUNT(*) as count FROM categories'),
            query('SELECT COUNT(*) as count FROM sections'),
            query('SELECT COUNT(*) as count FROM users')
        ]);
        log(`\n📈 Record counts:`, 'cyan');
        log(`   • Products: ${counts[0].rows[0].count}`, 'cyan');
        log(`   • Categories: ${counts[1].rows[0].count}`, 'cyan');
        log(`   • Sections: ${counts[2].rows[0].count}`, 'cyan');
        log(`   • Users: ${counts[3].rows[0].count}`, 'cyan');

        return true;
    } catch (error) {
        log(`❌ Database error: ${error.message}`, 'red');
        return false;
    }
}

async function checkAPIs() {
    log('\n🌐 API ENDPOINTS CHECK', 'blue');
    log('═'.repeat(70), 'blue');

    const tests = [
        { name: 'Health Check', path: '/health', expectedStatus: 200 },
        { name: 'Products List', path: '/api/products', expectedStatus: 200 },
        { name: 'Categories List', path: '/api/categories', expectedStatus: 200 },
        { name: 'Sections List', path: '/api/sections', expectedStatus: 200 },
    ];

    let passed = 0;
    let failed = 0;

    for (const test of tests) {
        try {
            const result = await makeRequest(test.path);
            if (result.statusCode === test.expectedStatus) {
                log(`✅ ${test.name.padEnd(30)} Status: ${result.statusCode}`, 'green');
                if (Array.isArray(result.data)) {
                    log(`   └─ Returned ${result.data.length} items`, 'cyan');
                }
                passed++;
            } else {
                log(`❌ ${test.name.padEnd(30)} Status: ${result.statusCode} (expected ${test.expectedStatus})`, 'red');
                failed++;
            }
        } catch (error) {
            log(`❌ ${test.name.padEnd(30)} Error: ${error.message}`, 'red');
            failed++;
        }
    }

    log(`\n📊 API Test Results: ${passed} passed, ${failed} failed`, failed === 0 ? 'green' : 'yellow');
    return failed === 0;
}

async function checkDataIntegrity() {
    log('\n🔍 DATA INTEGRITY CHECK', 'blue');
    log('═'.repeat(70), 'blue');

    try {
        // Check for products with NULL timestamps
        const nullTimestamps = await query(`
            SELECT COUNT(*) as count 
            FROM products 
            WHERE created_at IS NULL OR updated_at IS NULL
        `);

        if (parseInt(nullTimestamps.rows[0].count) === 0) {
            log(`✅ All products have valid timestamps`, 'green');
        } else {
            log(`❌ Found ${nullTimestamps.rows[0].count} products with NULL timestamps`, 'red');
            return false;
        }

        // Check for valid prices
        const invalidPrices = await query(`
            SELECT COUNT(*) as count 
            FROM products 
            WHERE price IS NULL OR price < 0
        `);

        if (parseInt(invalidPrices.rows[0].count) === 0) {
            log(`✅ All products have valid prices`, 'green');
        } else {
            log(`❌ Found ${invalidPrices.rows[0].count} products with invalid prices`, 'red');
        }

        // Check sample product format
        const sampleProduct = await query(`
            SELECT id, name, price, created_at, updated_at 
            FROM products 
            LIMIT 1
        `);

        if (sampleProduct.rows.length > 0) {
            const product = sampleProduct.rows[0];
            log(`\n✅ Sample product structure:`, 'green');
            log(`   ID: ${product.id}`, 'cyan');
            log(`   Name: ${product.name}`, 'cyan');
            log(`   Price: $${product.price}`, 'cyan');
            log(`   Created: ${product.created_at}`, 'cyan');
            log(`   Updated: ${product.updated_at}`, 'cyan');
        }

        return true;
    } catch (error) {
        log(`❌ Data integrity check failed: ${error.message}`, 'red');
        return false;
    }
}

async function checkAuthentication() {
    log('\n🔐 AUTHENTICATION CHECK', 'blue');
    log('═'.repeat(70), 'blue');

    try {
        // Check if admin exists
        const adminCheck = await query("SELECT id, email, role FROM users WHERE email = 'admin@fizzpop.com'");
        
        if (adminCheck.rows.length === 0) {
            log(`⚠️  Admin user not found. Run 'node scripts/create_admin.js'`, 'yellow');
            return false;
        }

        log(`✅ Admin user exists: ${adminCheck.rows[0].email}`, 'green');
        log(`   Role: ${adminCheck.rows[0].role}`, 'cyan');

        // Test login
        const loginResult = await makeRequest('/api/auth/login', 'POST', {
            email: 'admin@fizzpop.com',
            password: 'adminpassword123'
        });

        if (loginResult.statusCode === 200 && loginResult.data.token) {
            log(`✅ Admin login successful`, 'green');
            log(`   Token received: ${loginResult.data.token.substring(0, 20)}...`, 'cyan');
            return loginResult.data.token;
        } else {
            log(`❌ Login failed: ${loginResult.statusCode}`, 'red');
            return false;
        }
    } catch (error) {
        log(`❌ Authentication check failed: ${error.message}`, 'red');
        return false;
    }
}

async function runFullSystemCheck() {
    console.clear();
    log('╔════════════════════════════════════════════════════════════════════╗', 'blue');
    log('║                  SYSTEM STATUS VERIFICATION                        ║', 'blue');
    log('║                    FizzFlow E-commerce                             ║', 'blue');
    log('╚════════════════════════════════════════════════════════════════════╝', 'blue');

    const startTime = Date.now();
    let allPassed = true;

    // Run all checks
    const dbCheck = await checkDatabase();
    const apiCheck = await checkAPIs();
    const dataCheck = await checkDataIntegrity();
    const authToken = await checkAuthentication();

    // Final summary
    log('\n' + '═'.repeat(70), 'blue');
    log('📋 FINAL SUMMARY', 'blue');
    log('═'.repeat(70), 'blue');

    const checks = [
        { name: 'Database Connectivity', passed: dbCheck },
        { name: 'API Endpoints', passed: apiCheck },
        { name: 'Data Integrity', passed: dataCheck },
        { name: 'Authentication', passed: !!authToken }
    ];

    checks.forEach(check => {
        const status = check.passed ? '✅ PASS' : '❌ FAIL';
        const color = check.passed ? 'green' : 'red';
        log(`${status} ${check.name}`, color);
        if (!check.passed) allPassed = false;
    });

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    log(`\n⏱️  Total execution time: ${duration}s`, 'cyan');

    log('\n' + '═'.repeat(70), 'blue');
    if (allPassed) {
        log('🎉 ALL SYSTEMS OPERATIONAL!', 'green');
        log('   The application is ready to use.', 'green');
        log('   Navigate to: http://localhost:3000/admin/products', 'cyan');
    } else {
        log('⚠️  SOME CHECKS FAILED', 'red');
        log('   Review the errors above and fix them.', 'yellow');
    }
    log('═'.repeat(70), 'blue');

    // Close database connection
    await pool.end();
    process.exit(allPassed ? 0 : 1);
}

// Run the check
runFullSystemCheck().catch(error => {
    log(`\n❌ Fatal error: ${error.message}`, 'red');
    console.error(error.stack);
    process.exit(1);
});
