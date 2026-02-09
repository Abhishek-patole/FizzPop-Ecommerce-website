const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testOrderCreation() {
    console.log('🧪 Testing Order Creation\n');

    try {
        // Step 1: Admin Login
        console.log('Step 1: Logging in as admin...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/admin/login`, {
            email: 'admin@fizzpop.com',
            password: 'adminpassword123'
        });
        const { token } = loginResponse.data;
        console.log('✅ Logged in successfully\n');

        // Step 2: Get products
        console.log('Step 2: Fetching products...');
        const productsResponse = await axios.get(`${BASE_URL}/products`);
        const products = productsResponse.data.slice(0, 2); // Get first 2 products
        console.log(`✅ Found ${products.length} products\n`);

        // Step 3: Create order
        console.log('Step 3: Creating order...');
        const orderData = {
            items: products.map(p => ({
                id: p.id,
                quantity: 2,
                price: p.price
            })),
            totalAmount: products.reduce((sum, p) => sum + (p.price * 2), 0),
            shippingAddress: "123 Main Street, New York, NY, 10001",
            paymentMethod: "cod"
        };

        console.log('Order data:', JSON.stringify(orderData, null, 2));

        try {
            const orderResponse = await axios.post(`${BASE_URL}/orders`, orderData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('\n✅ Order created successfully!');
            console.log('Order:', orderResponse.data);
        } catch (orderError) {
            console.log('\n❌ Order creation failed!');
            if (orderError.response) {
                console.log('Status:', orderError.response.status);
                console.log('Error:', orderError.response.data);
            } else {
                console.log('Error:', orderError.message);
            }
        }

        // Step 4: Get all orders
        console.log('\nStep 4: Fetching all orders...');
        const ordersResponse = await axios.get(`${BASE_URL}/orders/admin/all`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log(`✅ Found ${ordersResponse.data.length} orders`);
        if (ordersResponse.data.length > 0) {
            console.log('Latest order:', ordersResponse.data[0]);
        }

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

testOrderCreation();
