const { query } = require('./config/db');

async function updateProductStocks() {
    console.log('📦 Updating product stocks...\n');

    try {
        // Get all products
        const products = await query('SELECT id, name, stock FROM products LIMIT 10');
        
        console.log('Current stock levels:');
        products.rows.forEach(p => {
            console.log(`  - ${p.name}: ${p.stock} units`);
        });

        // Update all products to have at least 50 stock
        await query('UPDATE products SET stock = 50 WHERE stock < 50');
        
        console.log('\n✅ Updated all products to have at least 50 units in stock\n');

        // Verify
        const updated = await query('SELECT id, name, stock FROM products LIMIT 10');
        console.log('Updated stock levels:');
        updated.rows.forEach(p => {
            console.log(`  - ${p.name}: ${p.stock} units`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

updateProductStocks();
