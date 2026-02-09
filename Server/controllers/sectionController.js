const { query } = require('../config/db');

/**
 * Section Controller
 * Handles homepage section management
 */

// Helper to convert snake_case to camelCase
const snakeToCamel = (str) => str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());

const objectSnakeToCamel = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    const newObj = {};
    for (const key in obj) {
        newObj[snakeToCamel(key)] = obj[key];
    }
    return newObj;
};

// Get all sections
exports.getAllSections = async (req, res) => {
    try {
        const { hidden, all } = req.query;

        let sql = 'SELECT * FROM sections WHERE 1=1';
        const params = [];

        // If 'all' is true, skip hidden status filter
        if (all === 'true') {
            // No filter on is_hidden
        } else if (hidden !== undefined) {
            sql += ' AND is_hidden = $1';
            params.push(hidden === 'true');
        } else {
            // By default, don't show hidden sections
            sql += ' AND is_hidden = false';
        }

        sql += ' ORDER BY display_order ASC';

        const result = await query(sql, params);
        const sections = result.rows.map(objectSnakeToCamel);

        res.status(200).json(sections);
    } catch (err) {
        console.error('Error fetching sections:', err);
        res.status(500).json({ error: 'Failed to fetch sections' });
    }
};

// Create new section
exports.createSection = async (req, res) => {
    const {
        title,
        subtitle,
        description,
        type,
        layout = 'grid',
        maxItems = 8,
        backgroundColor = '#ffffff',
        backgroundImage,
        textColor = '#000000',
        buttonText,
        buttonLink,
        buttonStyle = 'primary',
        isActive = true,
        isHidden = false,
        order = 0,
        content = {},
        settings = {}
    } = req.body;

    // Validate required fields
    if (!title || !type) {
        return res.status(400).json({ error: 'Title and type are required' });
    }

    try {
        const sql = `
            INSERT INTO sections (
                title, subtitle, description, type, layout, max_items,
                background_color, background_image, text_color,
                button_text, button_link, button_style,
                is_active, is_hidden, display_order,
                content, settings
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
            ) RETURNING *
        `;

        const values = [
            title,
            subtitle,
            description,
            type,
            layout,
            maxItems,
            backgroundColor,
            backgroundImage,
            textColor,
            buttonText,
            buttonLink,
            buttonStyle,
            isActive,
            isHidden,
            order,
            JSON.stringify(content),
            JSON.stringify(settings)
        ];

        const result = await query(sql, values);
        const section = objectSnakeToCamel(result.rows[0]);

        res.status(201).json(section);
    } catch (err) {
        console.error('Error creating section:', err);
        res.status(500).json({ error: 'Failed to create section' });
    }
};

// Update section
exports.updateSection = async (req, res) => {
    const { id } = req.params;
    const {
        title,
        subtitle,
        description,
        type,
        layout,
        maxItems,
        backgroundColor,
        backgroundImage,
        textColor,
        buttonText,
        buttonLink,
        buttonStyle,
        isActive,
        isHidden,
        order,
        content,
        settings
    } = req.body;

    const updates = [];
    const values = [];
    let paramIndex = 1;

    // Build dynamic update query
    if (title !== undefined) {
        updates.push(`title = $${paramIndex++}`);
        values.push(title);
    }
    if (subtitle !== undefined) {
        updates.push(`subtitle = $${paramIndex++}`);
        values.push(subtitle);
    }
    if (description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(description);
    }
    if (type !== undefined) {
        updates.push(`type = $${paramIndex++}`);
        values.push(type);
    }
    if (layout !== undefined) {
        updates.push(`layout = $${paramIndex++}`);
        values.push(layout);
    }
    if (maxItems !== undefined) {
        updates.push(`max_items = $${paramIndex++}`);
        values.push(maxItems);
    }
    if (backgroundColor !== undefined) {
        updates.push(`background_color = $${paramIndex++}`);
        values.push(backgroundColor);
    }
    if (backgroundImage !== undefined) {
        updates.push(`background_image = $${paramIndex++}`);
        values.push(backgroundImage);
    }
    if (textColor !== undefined) {
        updates.push(`text_color = $${paramIndex++}`);
        values.push(textColor);
    }
    if (buttonText !== undefined) {
        updates.push(`button_text = $${paramIndex++}`);
        values.push(buttonText);
    }
    if (buttonLink !== undefined) {
        updates.push(`button_link = $${paramIndex++}`);
        values.push(buttonLink);
    }
    if (buttonStyle !== undefined) {
        updates.push(`button_style = $${paramIndex++}`);
        values.push(buttonStyle);
    }
    if (isActive !== undefined) {
        updates.push(`is_active = $${paramIndex++}`);
        values.push(isActive);
    }
    if (isHidden !== undefined) {
        updates.push(`is_hidden = $${paramIndex++}`);
        values.push(isHidden);
    }
    if (order !== undefined) {
        updates.push(`display_order = $${paramIndex++}`);
        values.push(order);
    }
    if (content !== undefined) {
        updates.push(`content = $${paramIndex++}`);
        values.push(JSON.stringify(content));
    }
    if (settings !== undefined) {
        updates.push(`settings = $${paramIndex++}`);
        values.push(JSON.stringify(settings));
    }

    if (updates.length === 0) {
        return res.status(400).json({ error: 'No fields provided for update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    try {
        const sql = `
            UPDATE sections
            SET ${updates.join(', ')}
            WHERE id = $${paramIndex}
            RETURNING *
        `;

        const result = await query(sql, values);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Section not found' });
        }

        const section = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(section);
    } catch (err) {
        console.error('Error updating section:', err);
        res.status(500).json({ error: 'Failed to update section' });
    }
};

// Toggle section visibility
exports.toggleVisibility = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await query(
            `UPDATE sections 
             SET is_hidden = NOT is_hidden, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $1 
             RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Section not found' });
        }

        const section = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(section);
    } catch (err) {
        console.error('Error toggling section visibility:', err);
        res.status(500).json({ error: 'Failed to toggle section visibility' });
    }
};

// Reorder sections (bulk update)
exports.reorderSections = async (req, res) => {
    const { sections } = req.body; // Array of {id, displayOrder}

    if (!Array.isArray(sections) || sections.length === 0) {
        return res.status(400).json({ error: 'Sections array is required' });
    }

    try {
        // Use a transaction for atomicity
        const client = await require('../config/db').pool.connect();

        try {
            await client.query('BEGIN');

            for (const section of sections) {
                await client.query(
                    'UPDATE sections SET display_order = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
                    [section.displayOrder || section.display_order, section.id]
                );
            }

            await client.query('COMMIT');

            res.status(200).json({ message: 'Sections reordered successfully' });
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    } catch (err) {
        console.error('Error reordering sections:', err);
        res.status(500).json({ error: 'Failed to reorder sections' });
    }
};

// Delete section
exports.deleteSection = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await query(
            'DELETE FROM sections WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Section not found' });
        }

        res.status(200).json({ message: 'Section deleted successfully', id: result.rows[0].id });
    } catch (err) {
        console.error('Error deleting section:', err);
        res.status(500).json({ error: 'Failed to delete section' });
    }
};
