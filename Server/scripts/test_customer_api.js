const axios = require('axios');
require('dotenv').config();

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

const testCustomerAPI = async () => {
    try {
        console.log('--- TESTING SERVER API ---');

        // 0. Test Health/Products (Public)
        console.log('0. Testing Public Endpoint (/api/products)...');
        try {
            const prodRes = await axios.get(`${BASE_URL}/products`);
            console.log(`   Success! Status: ${prodRes.status}`);
        } catch (err) {
            console.error('   FAILED public endpoint:', err.message);
        }

        // 1. Login as Admin
        console.log('\n1. Logging in as Admin...');
        const loginRes = await axios.post(`${BASE_URL}/auth/admin/login`, {
            email: 'admin@fizzpop.com',
            password: 'adminpassword123'
        });

        const token = loginRes.data.token;
        console.log('   Success! Token received.');

        // 2. Fetch Customers
        console.log('\n2. Fetching Customers...');
        try {
            const customersRes = await axios.get(`${BASE_URL}/customers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log(`   Success! Status: ${customersRes.status}`);
            console.log(`   Customers Found: ${customersRes.data.length}`);
            console.table(customersRes.data.slice(0, 3));
        } catch (err) {
            console.error('   FAILED to fetch customers:', err.response ? err.response.data : err.message);
        }

    } catch (err) {
        console.error('CRITICAL FAILURE:', err.message);
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
        }
    }
};

testCustomerAPI();
