const http = require('http');

// Color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

const testEndpoint = (method, path, data = null) => {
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

        const req = http.request(options, (res) => {
            let responseData = '';

            res.on('data', (chunk) => {
                responseData += chunk;
            });

            res.on('end', () => {
                resolve({
                    statusCode: res.statusCode,
                    data: responseData,
                    parsed: (() => {
                        try {
                            return JSON.parse(responseData);
                        } catch (e) {
                            return responseData;
                        }
                    })()
                });
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (data) {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
};

const printResult = (name, result, error = null) => {
    if (error) {
        console.log(`${colors.red}✗ ${name} - ERROR: ${error.message}${colors.reset}`);
        return;
    }

    const statusColor = result.statusCode >= 200 && result.statusCode < 300 
        ? colors.green 
        : result.statusCode >= 400 && result.statusCode < 500 
        ? colors.yellow 
        : colors.red;

    console.log(`${statusColor}${result.statusCode >= 200 && result.statusCode < 300 ? '✓' : '✗'} ${name} - Status: ${result.statusCode}${colors.reset}`);
    
    if (result.statusCode >= 400) {
        console.log(`  ${colors.red}Error: ${JSON.stringify(result.parsed, null, 2)}${colors.reset}`);
    } else {
        if (Array.isArray(result.parsed)) {
            console.log(`  ${colors.cyan}Returned ${result.parsed.length} items${colors.reset}`);
        } else if (typeof result.parsed === 'object') {
            console.log(`  ${colors.cyan}Returned: ${JSON.stringify(result.parsed, null, 2).substring(0, 200)}...${colors.reset}`);
        }
    }
};

async function testAllEndpoints() {
    console.log(`${colors.blue}======================================${colors.reset}`);
    console.log(`${colors.blue}   API ENDPOINT COMPREHENSIVE TEST${colors.reset}`);
    console.log(`${colors.blue}======================================${colors.reset}\n`);

    // Test 1: Health Check
    console.log(`${colors.cyan}[1] Testing Health Check...${colors.reset}`);
    try {
        const result = await testEndpoint('GET', '/health');
        printResult('GET /health', result);
    } catch (error) {
        printResult('GET /health', null, error);
    }

    console.log();

    // Test 2: Products API
    console.log(`${colors.cyan}[2] Testing Products API...${colors.reset}`);
    try {
        const result = await testEndpoint('GET', '/api/products');
        printResult('GET /api/products', result);
    } catch (error) {
        printResult('GET /api/products', null, error);
    }

    // Test with hidden products
    try {
        const result = await testEndpoint('GET', '/api/products?hidden=true');
        printResult('GET /api/products?hidden=true', result);
    } catch (error) {
        printResult('GET /api/products?hidden=true', null, error);
    }

    console.log();

    // Test 3: Categories API
    console.log(`${colors.cyan}[3] Testing Categories API...${colors.reset}`);
    try {
        const result = await testEndpoint('GET', '/api/categories');
        printResult('GET /api/categories', result);
    } catch (error) {
        printResult('GET /api/categories', null, error);
    }

    console.log();

    // Test 4: Sections API
    console.log(`${colors.cyan}[4] Testing Sections API...${colors.reset}`);
    try {
        const result = await testEndpoint('GET', '/api/sections');
        printResult('GET /api/sections', result);
    } catch (error) {
        printResult('GET /api/sections', null, error);
    }

    console.log();

    // Test 5: Single Product
    console.log(`${colors.cyan}[5] Testing Single Product Fetch...${colors.reset}`);
    try {
        // First get a product ID
        const productsResult = await testEndpoint('GET', '/api/products');
        if (productsResult.parsed && productsResult.parsed.length > 0) {
            const productId = productsResult.parsed[0].id;
            const result = await testEndpoint('GET', `/api/products/${productId}`);
            printResult(`GET /api/products/${productId}`, result);
        } else {
            console.log(`${colors.yellow}⚠ No products available to test${colors.reset}`);
        }
    } catch (error) {
        printResult('GET /api/products/:id', null, error);
    }

    console.log();

    // Test 6: Orders API
    console.log(`${colors.cyan}[6] Testing Orders API...${colors.reset}`);
    try {
        const result = await testEndpoint('GET', '/api/orders');
        printResult('GET /api/orders', result);
    } catch (error) {
        printResult('GET /api/orders', null, error);
    }

    console.log();

    // Test 7: Customers API
    console.log(`${colors.cyan}[7] Testing Customers API...${colors.reset}`);
    try {
        const result = await testEndpoint('GET', '/api/customers');
        printResult('GET /api/customers', result);
    } catch (error) {
        printResult('GET /api/customers', null, error);
    }

    console.log();
    console.log(`${colors.blue}======================================${colors.reset}`);
    console.log(`${colors.blue}   TEST COMPLETE${colors.reset}`);
    console.log(`${colors.blue}======================================${colors.reset}\n`);

    process.exit(0);
}

// Run tests
testAllEndpoints();
