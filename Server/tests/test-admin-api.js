const { query } = require('../config/db');

async function testAdminAPI() {
    console.log('🧪 Testing Admin API Data\n');

    try {
        // Test customers
        console.log('📊 CUSTOMERS:');
        const customers = await query('SELECT COUNT(*) FROM users WHERE role = $1', ['user']);
        console.log(`   Total Customers: ${customers.rows[0].count}`);
        
        if (customers.rows[0].count > 0) {
            const sampleCustomers = await query('SELECT id, name, email, role FROM users WHERE role = $1 LIMIT 3', ['user']);
            console.log('   Sample Customers:');
            sampleCustomers.rows.forEach(c => console.log(`     - ${c.name} (${c.email})`));
        }
        console.log('');

        // Test categories
        console.log('📂 CATEGORIES:');
        const categories = await query('SELECT COUNT(*) FROM categories');
        console.log(`   Total Categories: ${categories.rows[0].count}`);
        
        if (categories.rows[0].count > 0) {
            const sampleCategories = await query('SELECT id, name, slug FROM categories LIMIT 5');
            console.log('   Sample Categories:');
            sampleCategories.rows.forEach(c => console.log(`     - ${c.name} (${c.slug})`));
        }
        console.log('');

        // Test sections
        console.log('🏗️  SECTIONS:');
        const sections = await query('SELECT COUNT(*) FROM sections');
        console.log(`   Total Sections: ${sections.rows[0].count}`);
        
        if (sections.rows[0].count > 0) {
            const sampleSections = await query('SELECT id, title, type, is_hidden FROM sections LIMIT 5');
            console.log('   Sample Sections:');
            sampleSections.rows.forEach(s => console.log(`     - ${s.title} (${s.type}) ${s.is_hidden ? '[Hidden]' : '[Visible]'}`));
        }
        console.log('');

        // Test products
        console.log('📦 PRODUCTS:');
        const products = await query('SELECT COUNT(*) FROM products');
        console.log(`   Total Products: ${products.rows[0].count}`);
        
        if (products.rows[0].count > 0) {
            const sampleProducts = await query('SELECT id, name, price FROM products LIMIT 5');
            console.log('   Sample Products:');
            sampleProducts.rows.forEach(p => console.log(`     - ${p.name} ($${p.price})`));
        }
        console.log('');

        // Test orders
        console.log('🛒 ORDERS:');
        const orders = await query('SELECT COUNT(*) FROM orders');
        console.log(`   Total Orders: ${orders.rows[0].count}`);
        console.log('');

        // Check admin user
        console.log('👤 ADMIN USER:');
        const admin = await query('SELECT id, name, email, role FROM users WHERE role = $1', ['admin']);
        if (admin.rows.length > 0) {
            console.log(`   ✅ Admin exists: ${admin.rows[0].name} (${admin.rows[0].email})`);
        } else {
            console.log('   ❌ No admin user found!');
        }
        console.log('');

        console.log('✅ Database test completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

testAdminAPI();
