const { query } = require('../config/db');
require('dotenv').config();

const addHeroSection = async () => {
    try {
        console.log('🎯 Adding hero section...');

        // Check if hero section already exists
        const checkResult = await query(
            "SELECT * FROM sections WHERE type = 'hero' AND title = 'Welcome to FizzPop'"
        );

        if (checkResult.rows.length > 0) {
            console.log('✅ Hero section already exists!');
            process.exit(0);
        }

        // Insert hero section at the top (display_order = 0)
        const result = await query(`
            INSERT INTO sections (
                title, subtitle, description, type, layout, max_items,
                background_color, background_image, text_color,
                button_text, button_link, button_style,
                is_active, is_hidden, display_order,
                content, settings
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
            ) RETURNING *
        `, [
            'Welcome to FizzPop',
            'Refresh Your Day with Fizzy Flavors',
            'Discover our premium selection of sparkling beverages, crafted with natural ingredients and bursting with flavor. From classic favorites to exotic new tastes, find your perfect refreshment.',
            'hero',
            'full-width',
            1,
            '#FF6B35',
            'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=1920',
            '#FFFFFF',
            'Shop Now',
            '/products',
            'primary',
            true,
            false,
            0, // First section
            JSON.stringify({
                showSearch: true,
                showCategories: true,
                heroStyle: 'gradient',
                alignment: 'left'
            }),
            JSON.stringify({
                columns: 1,
                spacing: 'large',
                padding: 'large',
                height: 'tall'
            })
        ]);

        console.log('✅ Hero section added successfully!');
        console.log('Section ID:', result.rows[0].id);

        // Update display order of other sections
        await query(`
            UPDATE sections 
            SET display_order = display_order + 1 
            WHERE type != 'hero' AND display_order >= 0
        `);

        console.log('✅ Other sections reordered!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error adding hero section:', err);
        process.exit(1);
    }
};

addHeroSection();
