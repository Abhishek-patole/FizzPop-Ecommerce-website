const { query } = require('../config/db');

/**
 * Theme Controller
 * Handles website theme customization
 */

// Get all theme settings
exports.getThemeSettings = async (req, res) => {
    try {
        const result = await query(
            'SELECT key, value, description, category FROM theme_settings WHERE is_active = true ORDER BY category, key'
        );
        
        // Transform array to nested object and parse JSON values
        const theme = {};
        result.rows.forEach(row => {
            try {
                // Parse JSON if the value is a string
                theme[row.key] = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
            } catch (e) {
                // If parsing fails, use the value as-is
                theme[row.key] = row.value;
            }
        });
        
        res.status(200).json(theme);
    } catch (err) {
        console.error('Error fetching theme settings:', err);
        res.status(500).json({ error: 'Failed to fetch theme settings' });
    }
};

// Update theme settings
exports.updateThemeSettings = async (req, res) => {
    const { colors, fonts, spacing, borders, buttons } = req.body;

    try {
        const updates = [];
        
        if (colors) {
            updates.push(
                query(
                    'UPDATE theme_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2',
                    [JSON.stringify(colors), 'colors']
                )
            );
        }
        
        if (fonts) {
            updates.push(
                query(
                    'UPDATE theme_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2',
                    [JSON.stringify(fonts), 'fonts']
                )
            );
        }
        
        if (spacing) {
            updates.push(
                query(
                    'UPDATE theme_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2',
                    [JSON.stringify(spacing), 'spacing']
                )
            );
        }
        
        if (borders) {
            updates.push(
                query(
                    'UPDATE theme_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2',
                    [JSON.stringify(borders), 'borders']
                )
            );
        }
        
        if (buttons) {
            updates.push(
                query(
                    'UPDATE theme_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2',
                    [JSON.stringify(buttons), 'buttons']
                )
            );
        }

        await Promise.all(updates);
        
        // Fetch updated theme
        const result = await query(
            'SELECT key, value FROM theme_settings WHERE is_active = true'
        );
        
        const theme = {};
        result.rows.forEach(row => {
            try {
                // Parse JSON if the value is a string
                theme[row.key] = typeof row.value === 'string' ? JSON.parse(row.value) : row.value;
            } catch (e) {
                theme[row.key] = row.value;
            }
        });
        
        res.status(200).json(theme);
    } catch (err) {
        console.error('Error updating theme settings:', err);
        res.status(500).json({ error: 'Failed to update theme settings' });
    }
};

// Reset theme to defaults
exports.resetTheme = async (req, res) => {
    try {
        const defaultSettings = {
            colors: {
                primary: '#FF6B35',
                secondary: '#F7931E',
                accent: '#4ECDC4',
                background: '#FFFFFF',
                foreground: '#0A0A0A',
                muted: '#F3F4F6',
                card: '#FFFFFF',
                border: '#E5E7EB'
            },
            fonts: {
                heading: 'Sora, sans-serif',
                body: 'Poppins, sans-serif'
            },
            spacing: {
                containerWidth: '1280px',
                sectionSpacing: '5rem'
            },
            borders: {
                radius: '0.5rem'
            },
            buttons: {
                style: 'rounded',
                size: 'md'
            }
        };

        const updates = Object.entries(defaultSettings).map(([key, value]) =>
            query(
                'UPDATE theme_settings SET value = $1, updated_at = CURRENT_TIMESTAMP WHERE key = $2',
                [JSON.stringify(value), key]
            )
        );

        await Promise.all(updates);
        
        res.status(200).json(defaultSettings);
    } catch (err) {
        console.error('Error resetting theme:', err);
        res.status(500).json({ error: 'Failed to reset theme' });
    }
};
