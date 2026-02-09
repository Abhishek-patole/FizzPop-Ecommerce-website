const { query } = require('../config/db');
require('dotenv').config();

const createSectionsTable = async () => {
    try {
        console.log('Creating sections table...');

        await query(`
            CREATE TABLE IF NOT EXISTS sections (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                subtitle VARCHAR(255),
                description TEXT,
                type VARCHAR(50) NOT NULL CHECK (type IN ('hero', 'featured-products', 'categories', 'new-arrivals', 'best-sellers', 'banner', 'testimonial', 'stats', 'newsletter', 'custom')),
                layout VARCHAR(50) DEFAULT 'grid' CHECK (layout IN ('grid', 'carousel', 'list', 'masonry', 'full-width', 'split')),
                max_items INTEGER DEFAULT 8,
                background_color VARCHAR(20) DEFAULT '#ffffff',
                background_image VARCHAR(500),
                text_color VARCHAR(20) DEFAULT '#000000',
                button_text VARCHAR(100),
                button_link VARCHAR(500),
                button_style VARCHAR(20) DEFAULT 'primary' CHECK (button_style IN ('primary', 'secondary', 'outline', 'ghost')),
                is_active BOOLEAN DEFAULT TRUE,
                is_hidden BOOLEAN DEFAULT FALSE,
                display_order INTEGER DEFAULT 0,
                content JSONB DEFAULT '{}',
                settings JSONB DEFAULT '{
                    "columns": 4,
                    "spacing": "normal",
                    "padding": "medium",
                    "autoplay": false,
                    "autoplaySpeed": 3000,
                    "showArrows": true,
                    "showDots": true,
                    "infinite": true
                }',
                analytics JSONB DEFAULT '{
                    "views": 0,
                    "clicks": 0,
                    "conversions": 0
                }',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('✅ Sections table created successfully!');

        // Create index
        await query(`
            CREATE INDEX IF NOT EXISTS idx_sections_display_order ON sections(display_order);
        `);

        console.log('✅ Section indexes created successfully!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error creating sections table:', err);
        process.exit(1);
    }
};

createSectionsTable();
