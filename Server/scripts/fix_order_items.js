const { query } = require('../config/db');
require('dotenv').config();

const fixOrderItemsProductId = async () => {
    try {
        console.log('🔧 Fixing order_items table to support UUID product IDs...\n');

        // Check current column type
        const checkColumn = await query(`
            SELECT data_type 
            FROM information_schema.columns 
            WHERE table_name = 'order_items' 
            AND column_name = 'product_id'
        `);

        if (checkColumn.rows.length > 0) {
            console.log(`Current product_id type: ${checkColumn.rows[0].data_type}`);
        }

        // Alter the column to TEXT to support UUIDs
        await query(`
            ALTER TABLE order_items 
            ALTER COLUMN product_id TYPE TEXT
        `);
        
        console.log('✅ Successfully changed product_id column to TEXT');
        console.log('   This column now supports both numeric IDs and UUIDs\n');

        // Verify the change
        const verifyColumn = await query(`
            SELECT data_type 
            FROM information_schema.columns 
            WHERE table_name = 'order_items' 
            AND column_name = 'product_id'
        `);

        console.log(`New product_id type: ${verifyColumn.rows[0].data_type}`);
        console.log('\n✨ Database schema updated successfully!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error fixing order_items table:', err.message);
        process.exit(1);
    }
};

fixOrderItemsProductId();
