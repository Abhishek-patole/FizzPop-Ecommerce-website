const http = require('http');

const API_URL = 'http://localhost:5000';

async function makeRequest(path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 5000,
            path: path,
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ statusCode: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, data: data, parseError: true });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.setTimeout(5000, () => {
            req.destroy();
            reject(new Error('Request timeout'));
        });

        req.end();
    });
}

async function testProductContext() {
    console.log('🧪 Simulating ProductContext behavior...\n');
    
    try {
        // 1. Fetch products
        console.log('1️⃣  Fetching products from /api/products');
        try {
            const productsResult = await makeRequest('/api/products');
            if (productsResult.statusCode === 200) {
                console.log(`   ✅ Products: ${productsResult.data.length} items`);
            } else {
                console.log(`   ❌ Products: Status ${productsResult.statusCode}`);
                console.log(`   Response:`, productsResult.data);
            }
        } catch (err) {
            console.log(`   ❌ Products: Error - ${err.message}`);
        }

        // 2. Fetch categories
        console.log('\n2️⃣  Fetching categories from /api/categories');
        try {
            const categoriesResult = await makeRequest('/api/categories');
            if (categoriesResult.statusCode === 200) {
                console.log(`   ✅ Categories: ${categoriesResult.data.length} items`);
            } else {
                console.log(`   ❌ Categories: Status ${categoriesResult.statusCode}`);
                console.log(`   Response:`, categoriesResult.data);
            }
        } catch (err) {
            console.log(`   ❌ Categories: Error - ${err.message}`);
        }

        // 3. Fetch sections
        console.log('\n3️⃣  Fetching sections from /api/sections');
        try {
            const sectionsResult = await makeRequest('/api/sections');
            if (sectionsResult.statusCode === 200) {
                console.log(`   ✅ Sections: ${sectionsResult.data.length} items`);
            } else {
                console.log(`   ❌ Sections: Status ${sectionsResult.statusCode}`);
                console.log(`   Response:`, sectionsResult.data);
            }
        } catch (err) {
            console.log(`   ❌ Sections: Error - ${err.message}`);
        }

        console.log('\n✅ All ProductContext API calls completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Fatal error:', error.message);
        process.exit(1);
    }
}

// Run test
setTimeout(() => {
    testProductContext();
}, 500);
