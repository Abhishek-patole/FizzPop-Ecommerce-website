const { query } = require('../config/db');

/**
 * Category Controller
 * Handles all category-related business logic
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

// Get all categories
exports.getAllCategories = async (req, res) => {
    try {
        const { hidden } = req.query;
        
        let sql = 'SELECT * FROM categories WHERE 1=1';
        const params = [];

        if (hidden !== undefined) {
            sql += ' AND is_hidden = $1';
            params.push(hidden === 'true');
        } else {
            // By default, don't show hidden categories
            sql += ' AND is_hidden = false';
        }

        sql += ' ORDER BY display_order ASC, name ASC';

        const result = await query(sql, params);
        const categories = result.rows.map(objectSnakeToCamel);
        
        res.status(200).json(categories);
    } catch (err) {
        console.error('Error fetching categories:', err);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
};

// Get single category by ID
exports.getCategoryById = async (req, res) => {
    const { id } = req.params;
    
    try {
        const result = await query('SELECT * FROM categories WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }
        
        const category = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(category);
    } catch (err) {
        console.error('Error fetching category:', err);
        res.status(500).json({ error: 'Failed to fetch category' });
    }
};

// Create new category
exports.createCategory = async (req, res) => {
    const { name, slug, description, image, displayOrder } = req.body;

    if (!name || !slug) {
        return res.status(400).json({ error: 'Name and slug are required' });
    }

    try {
        const result = await query(
            `INSERT INTO categories (name, slug, description, image, display_order)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [name, slug, description || null, image || null, displayOrder || 0]
        );
        
        const category = objectSnakeToCamel(result.rows[0]);
        res.status(201).json(category);
    } catch (err) {
        console.error('Error creating category:', err);
        
        if (err.code === '23505') { // Unique constraint violation
            return res.status(400).json({ error: 'Category name or slug already exists' });
        }
        
        res.status(500).json({ error: 'Failed to create category' });
    }
};

// Update category
exports.updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, slug, description, image, displayOrder, isHidden } = req.body;

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
        updates.push(`name = $${paramIndex++}`);
        values.push(name);
    }
    if (slug !== undefined) {
        updates.push(`slug = $${paramIndex++}`);
        values.push(slug);
    }
    if (description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(description);
    }
    if (image !== undefined) {
        updates.push(`image = $${paramIndex++}`);
        values.push(image);
    }
    if (displayOrder !== undefined) {
        updates.push(`display_order = $${paramIndex++}`);
        values.push(displayOrder);
    }
    if (isHidden !== undefined) {
        updates.push(`is_hidden = $${paramIndex++}`);
        values.push(isHidden);
    }

    if (updates.length === 0) {
        return res.status(400).json({ error: 'No fields provided for update' });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    try {
        const sql = `
            UPDATE categories
            SET ${updates.join(', ')}
            WHERE id = $${paramIndex}
            RETURNING *
        `;
        
        const result = await query(sql, values);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }
        
        const category = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(category);
    } catch (err) {
        console.error('Error updating category:', err);
        
        if (err.code === '23505') {
            return res.status(400).json({ error: 'Category name or slug already exists' });
        }
        
        res.status(500).json({ error: 'Failed to update category' });
    }
};

// Delete category
exports.deleteCategory = async (req, res) => {
    const { id } = req.params;
    
    try {
        const result = await query('DELETE FROM categories WHERE id = $1 RETURNING id', [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }
        
        res.status(200).json({ message: 'Category deleted successfully' });
    } catch (err) {
        console.error('Error deleting category:', err);
        res.status(500).json({ error: 'Failed to delete category' });
    }
};

// Toggle category visibility
exports.toggleVisibility = async (req, res) => {
    const { id } = req.params;
    
    try {
        const result = await query(
            `UPDATE categories 
             SET is_hidden = NOT is_hidden, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $1 
             RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Category not found' });
        }
        
        const category = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(category);
    } catch (err) {
        console.error('Error toggling category visibility:', err);
        res.status(500).json({ error: 'Failed to toggle category visibility' });
    }
};
