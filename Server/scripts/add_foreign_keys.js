const { query } = require('../config/db');
require('dotenv').config();

const addForeignKeys = async () => {
    try {
        console.log('Adding foreign key constraints...');

        // Add foreign key from order_items to products
        await query(`
            DO $$ 
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint 
                    WHERE conname = 'fk_order_items_product'
                ) THEN
                    ALTER TABLE order_items 
                    ADD CONSTRAINT fk_order_items_product 
                    FOREIGN KEY (product_id) 
                    REFERENCES products(id) 
                    ON DELETE RESTRICT;
                END IF;
            END $$;
        `);

        console.log('✅ Foreign key constraints added successfully!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error adding foreign keys:', err);
        process.exit(1);
    }
};

addForeignKeys();
