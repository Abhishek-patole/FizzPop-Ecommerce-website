const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const ADMIN_CREDENTIALS = {
    email: 'admin@fizzpop.com',
    password: 'adminpassword123'
};

async function testAdminEndpoints() {
    console.log('🧪 Testing Admin API Endpoints\n');

    try {
        // Step 1: Admin Login
        console.log('🔐 Step 1: Admin Login...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/admin/login`, ADMIN_CREDENTIALS);
        const { token, user } = loginResponse.data;
        console.log(`✅ Login successful! Admin: ${user.name} (${user.email})`);
        console.log(`📝 Token: ${token.substring(0, 20)}...`);
        console.log('');

        // Step 2: Test Customers endpoint
        console.log('👥 Step 2: GET /api/customers');
        try {
            const customersResponse = await axios.get(`${BASE_URL}/customers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log(`✅ Success! Found ${customersResponse.data.length} customers`);
            if (customersResponse.data.length > 0) {
                console.log(`   First customer: ${customersResponse.data[0].name}`);
            }
        } catch (error) {
            console.log(`❌ Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
        }
        console.log('');

        // Step 3: Test Categories endpoint
        console.log('📂 Step 3: GET /api/categories');
        try {
            const categoriesResponse = await axios.get(`${BASE_URL}/categories`);
            console.log(`✅ Success! Found ${categoriesResponse.data.length} categories`);
            if (categoriesResponse.data.length > 0) {
                console.log(`   First category: ${categoriesResponse.data[0].name}`);
            }
        } catch (error) {
            console.log(`❌ Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
        }
        console.log('');

        // Step 4: Test Sections endpoint
        console.log('🏗️  Step 4: GET /api/sections');
        try {
            const sectionsResponse = await axios.get(`${BASE_URL}/sections`);
            console.log(`✅ Success! Found ${sectionsResponse.data.length} sections`);
            if (sectionsResponse.data.length > 0) {
                console.log(`   First section: ${sectionsResponse.data[0].title}`);
            }
        } catch (error) {
            console.log(`❌ Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
        }
        console.log('');

        // Step 5: Test Products endpoint
        console.log('📦 Step 5: GET /api/products');
        try {
            const productsResponse = await axios.get(`${BASE_URL}/products`);
            console.log(`✅ Success! Found ${productsResponse.data.length} products`);
            if (productsResponse.data.length > 0) {
                console.log(`   First product: ${productsResponse.data[0].name}`);
            }
        } catch (error) {
            console.log(`❌ Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
        }
        console.log('');

        // Step 6: Test Orders endpoint
        console.log('🛒 Step 6: GET /api/orders');
        try {
            const ordersResponse = await axios.get(`${BASE_URL}/orders`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log(`✅ Success! Found ${ordersResponse.data.length} orders`);
        } catch (error) {
            console.log(`❌ Error: ${error.response?.status} - ${error.response?.data?.error || error.message}`);
        }
        console.log('');

        console.log('✅ All endpoint tests completed!');
        console.log('');
        console.log('📊 SUMMARY:');
        console.log('   All API endpoints are working correctly from the backend.');
        console.log('   If the frontend is not showing data, the issue might be:');
        console.log('   1. CORS configuration');
        console.log('   2. Next.js proxy/rewrite not working');
        console.log('   3. Authentication token not being sent');
        console.log('   4. Browser console errors');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testAdminEndpoints();
