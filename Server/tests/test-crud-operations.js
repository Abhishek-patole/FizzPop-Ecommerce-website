const http = require('http');
const { query } = require('../config/db');
require('dotenv').config();

const API_BASE = 'http://localhost:5000';

// First, let's get an admin token
async function getAdminToken() {
    // Check if admin user exists
    const adminCheck = await query("SELECT * FROM users WHERE email = 'admin@fizzpop.com'");
    
    if (adminCheck.rows.length === 0) {
        console.log('❌ Admin user not found. Please run create_admin.js first.');
        process.exit(1);
    }

    return new Promise((resolve, reject) => {
        const loginData = JSON.stringify({
            email: 'admin@fizzpop.com',
            password: 'adminpassword123'
        });

        const options = {
            hostname: 'localhost',
            port: 5000,
            path: '/api/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(loginData)
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                if (res.statusCode === 200) {
                    const parsed = JSON.parse(data);
                    resolve(parsed.token);
                } else {
                    reject(new Error(`Login failed: ${data}`));
                }
            });
        });

        req.on('error', reject);
        req.write(loginData);
        req.end();
    });
}

function makeRequest(path, method = 'GET', data = null, token = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        if (data) {
            options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(data));
        }

        const req = http.request(options, (res) => {
            let responseData = '';
            res.on('data', (chunk) => { responseData += chunk; });
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(responseData);
                    resolve({ statusCode: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: responseData });
                }
            });
        });

        req.on('error', reject);
        req.setTimeout(5000, () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function testCRUD() {
    console.log('🧪 COMPREHENSIVE CRUD TESTING\n');
    console.log('='.repeat(70));

    let token;
    let testProductId;

    try {
        // Step 1: Login as admin
        console.log('\n1️⃣  Logging in as admin...');
        token = await getAdminToken();
        console.log('   ✅ Login successful, token obtained');

        // Step 2: CREATE - Add a new product
        console.log('\n2️⃣  CREATE: Adding new test product...');
        const newProduct = {
            name: `CRUD Test Product ${Date.now()}`,
            description: 'This is a test product for CRUD operations',
            price: 9.99,
            originalPrice: 12.99,
            image: 'https://example.com/test.jpg',
            category: 'Classic Sodas',
            flavor: 'Test Flavor',
            size: '500ml',
            stock: 100,
            rating: 4.5,
            reviews: 0,
            isNew: true,
            isFeatured: false
        };

        const createResult = await makeRequest('/api/products', 'POST', newProduct, token);
        if (createResult.statusCode === 201) {
            testProductId = createResult.data.id;
            console.log(`   ✅ Product created with ID: ${testProductId}`);
        } else {
            console.log(`   ❌ Failed to create product: ${createResult.statusCode}`);
            console.log(`   Response:`, createResult.data);
            throw new Error('CREATE failed');
        }

        // Step 3: READ - Get the product
        console.log('\n3️⃣  READ: Fetching the created product...');
        const readResult = await makeRequest(`/api/products/${testProductId}`, 'GET');
        if (readResult.statusCode === 200) {
            console.log(`   ✅ Product retrieved: ${readResult.data.name}`);
        } else {
            console.log(`   ❌ Failed to read product: ${readResult.statusCode}`);
        }

        // Step 4: UPDATE - Modify the product
        console.log('\n4️⃣  UPDATE: Modifying the product...');
        const updateData = {
            price: 7.99,
            description: 'Updated description for CRUD test'
        };
        const updateResult = await makeRequest(`/api/products/${testProductId}`, 'PUT', updateData, token);
        if (updateResult.statusCode === 200) {
            console.log(`   ✅ Product updated, new price: $${updateResult.data.price}`);
        } else {
            console.log(`   ❌ Failed to update product: ${updateResult.statusCode}`);
            console.log(`   Response:`, updateResult.data);
        }

        // Step 5: TOGGLE VISIBILITY
        console.log('\n5️⃣  TOGGLE: Changing product visibility...');
        const toggleResult = await makeRequest(`/api/products/${testProductId}/toggle-visibility`, 'PATCH', null, token);
        if (toggleResult.statusCode === 200) {
            console.log(`   ✅ Visibility toggled, isHidden: ${toggleResult.data.isHidden}`);
        } else {
            console.log(`   ❌ Failed to toggle visibility: ${toggleResult.statusCode}`);
        }

        // Step 6: GET ALL PRODUCTS (including hidden)
        console.log('\n6️⃣  GET ALL: Fetching all products including hidden...');
        const allResult = await makeRequest('/api/products?hidden=true', 'GET');
        if (allResult.statusCode === 200) {
            const hiddenCount = allResult.data.filter(p => p.isHidden).length;
            console.log(`   ✅ Found ${allResult.data.length} products (${hiddenCount} hidden)`);
        } else {
            console.log(`   ❌ Failed to get products: ${allResult.statusCode}`);
        }

        // Step 7: DELETE - Remove the test product
        console.log('\n7️⃣  DELETE: Removing test product...');
        const deleteResult = await makeRequest(`/api/products/${testProductId}`, 'DELETE', null, token);
        if (deleteResult.statusCode === 200) {
            console.log(`   ✅ Product deleted successfully`);
        } else {
            console.log(`   ❌ Failed to delete product: ${deleteResult.statusCode}`);
        }

        // Step 8: VERIFY DELETION
        console.log('\n8️⃣  VERIFY: Confirming product is deleted...');
        const verifyResult = await makeRequest(`/api/products/${testProductId}`, 'GET');
        if (verifyResult.statusCode === 404) {
            console.log(`   ✅ Confirmed: Product no longer exists`);
        } else {
            console.log(`   ⚠️  Unexpected status: ${verifyResult.statusCode}`);
        }

        console.log('\n' + '='.repeat(70));
        console.log('\n🎉 ALL CRUD OPERATIONS COMPLETED SUCCESSFULLY!\n');
        
        process.exit(0);

    } catch (error) {
        console.log('\n' + '='.repeat(70));
        console.error('\n❌ CRUD TEST FAILED:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

// Wait a bit for server to be ready, then run tests
setTimeout(testCRUD, 500);
