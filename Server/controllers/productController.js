const { query } = require('../config/db');

/**
 * Product Controller
 * Handles all product-related business logic
 */

// Helper function to convert camelCase to snake_case for PostgreSQL columns
const camelToSnake = (str) => str.replace(/([A-Z])/g, "_$1").toLowerCase();

// Helper to convert snake_case to camelCase for frontend
const snakeToCamel = (str) => str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());

// Convert entire object from snake_case to camelCase
const objectSnakeToCamel = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    const newObj = {};
    for (const key in obj) {
        newObj[snakeToCamel(key)] = obj[key];
    }
    return newObj;
};

// Get all products
exports.getAllProducts = async (req, res) => {
    try {
        const { category, featured, hidden } = req.query;

        let sql = 'SELECT * FROM products WHERE 1=1';
        const params = [];
        let paramCount = 1;

        if (category) {
            sql += ` AND category = $${paramCount++}`;
            params.push(category);
        }

        if (featured !== undefined) {
            sql += ` AND is_featured = $${paramCount++}`;
            params.push(featured === 'true');
        }

        if (hidden !== undefined) {
            sql += ` AND is_hidden = $${paramCount++}`;
            params.push(hidden === 'true');
        } else {
            // By default, don't show hidden products
            sql += ` AND is_hidden = false`;
        }

        sql += ' ORDER BY created_at DESC';

        const result = await query(sql, params);

        // Convert snake_case to camelCase for frontend
        const products = result.rows.map(objectSnakeToCamel);

        res.status(200).json(products);
    } catch (err) {
        console.error('Error fetching products:', err);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};

// Get single product by ID
exports.getProductById = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await query('SELECT * FROM products WHERE id = $1', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const product = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(product);
    } catch (err) {
        console.error('Error fetching product:', err);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
};

// Create new product
exports.createProduct = async (req, res) => {
    const fields = req.body;

    // Validate required fields
    if (!fields.name || !fields.price) {
        return res.status(400).json({ error: 'Name and price are required' });
    }

    // Validate price
    if (fields.price < 0) {
        return res.status(400).json({ error: 'Price must be positive' });
    }

    const columns = [];
    const placeholders = [];
    const values = [];
    let paramIndex = 1;

    // Whitelist allowed fields to prevent SQL injection
    const allowedFields = [
        'name', 'description', 'price', 'originalPrice', 'image',
        'category', 'flavor', 'size', 'stock', 'rating', 'reviews',
        'isNew', 'isFeatured', 'isHidden', 'ingredients', 'nutritionFacts'
    ];

    for (const key in fields) {
        if (!allowedFields.includes(key)) continue;
        if (key === 'id') continue;
        // Skip undefined values
        if (fields[key] === undefined) continue;

        const column = camelToSnake(key);
        columns.push(column);
        placeholders.push(`$${paramIndex++}`);
        values.push(fields[key]);
    }

    if (columns.length === 0) {
        return res.status(400).json({ error: 'No valid fields provided' });
    }

    try {
        const sql = `
            INSERT INTO products (${columns.join(', ')})
            VALUES (${placeholders.join(', ')})
            RETURNING *;
        `;

        const result = await query(sql, values);
        const product = objectSnakeToCamel(result.rows[0]);

        res.status(201).json(product);
    } catch (err) {
        console.error('CRITICAL ERROR creating product:', err.message);
        console.error('Stack:', err.stack);
        console.error('Request Body:', JSON.stringify(fields, null, 2));

        // Handle specific database errors
        if (err.code === '23505') {
            return res.status(400).json({ error: 'Product name already exists' });
        }
        if (err.code === '22P02') {
            return res.status(400).json({ error: 'Invalid data format (e.g. invalid UUID or numeric value)' });
        }

        res.status(500).json({ error: 'Failed to create product: ' + err.message });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const fields = req.body;

    const setClauses = [];
    const values = [];
    let paramIndex = 1;

    // Whitelist allowed fields
    const allowedFields = [
        'name', 'description', 'price', 'originalPrice', 'image',
        'category', 'flavor', 'size', 'stock', 'rating', 'reviews',
        'isNew', 'isFeatured', 'isHidden', 'ingredients', 'nutritionFacts'
    ];

    for (const key in fields) {
        if (!allowedFields.includes(key)) continue;
        if (key === 'id') continue;
        // Skip undefined values
        if (fields[key] === undefined) continue;

        const column = camelToSnake(key);
        setClauses.push(`${column} = $${paramIndex++}`);
        values.push(fields[key]);
    }

    if (setClauses.length === 0) {
        return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    // Add updated_at timestamp
    setClauses.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    try {
        const sql = `
            UPDATE products
            SET ${setClauses.join(', ')}
            WHERE id = $${paramIndex}
            RETURNING *;
        `;
        const result = await query(sql, values);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const product = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(product);
    } catch (err) {
        console.error('CRITICAL ERROR updating product:', err.message);
        console.error('Target ID:', id);
        console.error('Request Body:', JSON.stringify(fields, null, 2));

        if (err.code === '22P02') {
            return res.status(400).json({ error: 'Invalid data format (e.g. invalid UUID)' });
        }

        res.status(500).json({ error: 'Failed to update product: ' + err.message });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (err) {
        console.error('Error deleting product:', err);

        // Check if it's a foreign key constraint error
        if (err.code === '23503') {
            return res.status(400).json({
                error: 'Cannot delete product as it is referenced in existing orders'
            });
        }

        res.status(500).json({ error: 'Failed to delete product' });
    }
};

// Toggle product visibility
exports.toggleVisibility = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await query(
            `UPDATE products 
             SET is_hidden = NOT is_hidden, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $1 
             RETURNING *`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }

        const product = objectSnakeToCamel(result.rows[0]);
        res.status(200).json(product);
    } catch (err) {
        console.error('Error toggling product visibility:', err);
        res.status(500).json({ error: 'Failed to toggle product visibility' });
    }
};
