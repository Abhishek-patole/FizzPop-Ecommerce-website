const http = require('http');

function makeRequest(options, postData) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, body }));
        });

        req.on('error', (e) => reject(e));

        if (postData) {
            req.write(postData);
        }
        req.end();
    });
}

async function run() {
    console.log('--- NATIVE HTTP TEST ---');

    // 1. Test Public Endpoint
    console.log('\n1. Testing /api/products...');
    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/products',
            method: 'GET'
        });
        console.log(`   Status: ${res.statusCode}`);
        console.log(`   Body length: ${res.body.length}`);
    } catch (e) {
        console.error('   FAILED:', e.message);
    }

    // 2. Test Admin Login
    console.log('\n2. Testing /api/auth/admin/login...');
    const loginData = JSON.stringify({
        email: 'admin@fizzpop.com',
        password: 'adminpassword123'
    });

    try {
        const res = await makeRequest({
            hostname: 'localhost',
            port: 5000,
            path: '/api/auth/admin/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(loginData)
            }
        }, loginData);

        console.log(`   Status: ${res.statusCode}`);
        // console.log(`   Body: ${res.body}`); // Hide long body

        const token = JSON.parse(res.body).token;
        if (token) {
            console.log('\n3. Testing /api/customers with token...');
            try {
                const custRes = await makeRequest({
                    hostname: 'localhost',
                    port: 5000,
                    path: '/api/customers',
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log(`   Status: ${custRes.statusCode}`);
                console.log(`   Body length: ${custRes.body.length}`);
                console.log(`   Body preview: ${custRes.body.substring(0, 200)}`);
            } catch (e) {
                console.error('   FAILED customers:', e.message);
            }
        }

    } catch (e) {
        console.error('   FAILED:', e.message);
    }
}

run();
