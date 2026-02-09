const { query } = require('../config/db');
require('dotenv').config();

const createThemeSettingsTable = async () => {
    try {
        console.log('Creating theme_settings table...');

        await query(`
            CREATE TABLE IF NOT EXISTS theme_settings (
                id SERIAL PRIMARY KEY,
                key VARCHAR(100) UNIQUE NOT NULL,
                value JSONB NOT NULL,
                description TEXT,
                category VARCHAR(50) DEFAULT 'general',
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        console.log('✅ Theme settings table created successfully!');

        // Insert default theme settings
        await query(`
            INSERT INTO theme_settings (key, value, description, category)
            VALUES 
                ('colors', $1, 'Color scheme settings', 'appearance'),
                ('fonts', $2, 'Typography settings', 'appearance'),
                ('spacing', $3, 'Spacing and layout settings', 'appearance'),
                ('borders', $4, 'Border and radius settings', 'appearance'),
                ('buttons', $5, 'Button style settings', 'appearance')
            ON CONFLICT (key) DO NOTHING
        `, [
            JSON.stringify({
                primary: '#FF6B35',
                secondary: '#F7931E',
                accent: '#4ECDC4',
                background: '#FFFFFF',
                foreground: '#0A0A0A',
                muted: '#F3F4F6',
                card: '#FFFFFF',
                border: '#E5E7EB'
            }),
            JSON.stringify({
                heading: 'Sora, sans-serif',
                body: 'Poppins, sans-serif'
            }),
            JSON.stringify({
                containerWidth: '1280px',
                sectionSpacing: '5rem'
            }),
            JSON.stringify({
                radius: '0.5rem'
            }),
            JSON.stringify({
                style: 'rounded',
                size: 'md'
            })
        ]);

        console.log('✅ Default theme settings inserted!');

        // Create index
        await query(`
            CREATE INDEX IF NOT EXISTS idx_theme_settings_category ON theme_settings(category);
        `);

        console.log('✅ Theme settings indexes created successfully!');

        process.exit(0);
    } catch (err) {
        console.error('❌ Error creating theme_settings table:', err);
        process.exit(1);
    }
};

createThemeSettingsTable();
