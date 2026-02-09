const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function debug() {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@fizzpop.com',
            password: 'adminpassword123'
        });
        const token = loginRes.data.token;

        const testCases = [
            {
                name: "Price is 0 (Previously failed)",
                payload: { name: "Free Product Test", price: 0, description: "Test" }
            },
            {
                name: "Original Price (300) is lower than Price (400) (User's specific error case)",
                payload: { name: "Price Hike Test", price: 400, originalPrice: 300, description: "Test" }
            },
            {
                name: "Stock is 0",
                payload: { name: "Zero Stock Test", price: 10, stock: 0, description: "Test" }
            },
            {
                name: "Ingredients and Nutrition (New columns test)",
                payload: {
                    name: "Complex Product Test",
                    price: 15,
                    ingredients: ["Water", "Sugar"],
                    nutritionFacts: { calories: 100 }
                }
            }
        ];

        for (const tc of testCases) {
            console.log(`\nTesting Case: ${tc.name}`);
            try {
                const res = await axios.post(`${API_URL}/products`, tc.payload, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                console.log('  ✅ Success!', res.data.id);
            } catch (err) {
                console.log('  ❌ Failed!', JSON.stringify(err.response?.data || err.message));
            }
        }

        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

debug();
