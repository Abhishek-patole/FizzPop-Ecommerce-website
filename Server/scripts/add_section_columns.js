const { query } = require('../config/db');
require('dotenv').config();

const addMissingSectionColumns = async () => {
    try {
        console.log('🔧 Adding missing columns to sections table...');

        // Add columns one by one (IF NOT EXISTS)
        const columns = [
            { name: 'subtitle', type: 'VARCHAR(255)' },
            { name: 'description', type: 'TEXT' },
            { name: 'layout', type: "VARCHAR(50) DEFAULT 'grid' CHECK (layout IN ('grid', 'carousel', 'list', 'masonry', 'full-width', 'split'))" },
            { name: 'max_items', type: 'INTEGER DEFAULT 8' },
            { name: 'background_color', type: "VARCHAR(20) DEFAULT '#ffffff'" },
            { name: 'background_image', type: 'VARCHAR(500)' },
            { name: 'text_color', type: "VARCHAR(20) DEFAULT '#000000'" },
            { name: 'button_text', type: 'VARCHAR(100)' },
            { name: 'button_link', type: 'VARCHAR(500)' },
            { name: 'button_style', type: "VARCHAR(20) DEFAULT 'primary' CHECK (button_style IN ('primary', 'secondary', 'outline', 'ghost'))" },
            { name: 'is_active', type: 'BOOLEAN DEFAULT TRUE' },
            { name: 'content', type: "JSONB DEFAULT '{}'" },
            { name: 'settings', type: `JSONB DEFAULT '{
                "columns": 4,
                "spacing": "normal",
                "padding": "medium",
                "autoplay": false,
                "autoplaySpeed": 3000,
                "showArrows": true,
                "showDots": true,
                "infinite": true
            }'` },
            { name: 'analytics', type: `JSONB DEFAULT '{
                "views": 0,
                "clicks": 0,
                "conversions": 0
            }'` }
        ];

        for (const col of columns) {
            try {
                await query(`
                    ALTER TABLE sections 
                    ADD COLUMN IF NOT EXISTS ${col.name} ${col.type}
                `);
                console.log(`   ✅ Added/verified column: ${col.name}`);
            } catch (err) {
                if (err.code === '42701') {
                    console.log(`   ⏭️  Column ${col.name} already exists, skipping...`);
                } else {
                    throw err;
                }
            }
        }

        // Update the type column constraint to include more types
        try {
            await query(`
                ALTER TABLE sections 
                DROP CONSTRAINT IF EXISTS sections_type_check
            `);
            
            await query(`
                ALTER TABLE sections 
                ADD CONSTRAINT sections_type_check 
                CHECK (type IN ('hero', 'featured-products', 'categories', 'new-arrivals', 'best-sellers', 'banner', 'testimonial', 'stats', 'newsletter', 'custom'))
            `);
            console.log('   ✅ Updated type constraint');
        } catch (err) {
            console.log('   ⚠️  Could not update type constraint:', err.message);
        }

        console.log('\n✅ All missing columns added successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error adding columns:', err);
        process.exit(1);
    }
};

addMissingSectionColumns();
