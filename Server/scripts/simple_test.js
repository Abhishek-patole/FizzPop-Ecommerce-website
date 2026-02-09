console.log('Hello from Node!');
const http = require('http');
console.log('HTTP module loaded');
try {
    const axios = require('axios');
    console.log('Axios module loaded');
} catch (e) {
    console.error('Axios FAILED:', e.message);
}
