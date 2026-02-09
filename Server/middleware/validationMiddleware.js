/**
 * Input Validation Middleware
 * Provides common validation functions for request data
 */

// Validate product data
exports.validateProduct = (req, res, next) => {
    const { name, price, description, category } = req.body;
    const errors = [];
    const isUpdate = req.method === 'PUT' || req.method === 'PATCH';

    // Required fields (only for POST/CREATE)
    if (!isUpdate) {
        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            errors.push('Name is required and must be a non-empty string');
        }

        if (price === undefined || price === null || isNaN(price) || parseFloat(price) < 0) {
            errors.push('Price is required and must be a positive number');
        }
    } else {
        // For updates, validate only if fields are provided
        if (name !== undefined && (typeof name !== 'string' || name.trim().length === 0)) {
            errors.push('Name must be a non-empty string');
        }

        if (price !== undefined && (isNaN(price) || parseFloat(price) < 0)) {
            errors.push('Price must be a positive number');
        }
    }

    // Optional field validation
    if (description && typeof description !== 'string') {
        errors.push('Description must be a string');
    }

    if (category && typeof category !== 'string') {
        errors.push('Category must be a string');
    }

    // Price limits
    if (price > 999999.99) {
        errors.push('Price cannot exceed 999,999.99');
    }

    if (req.body.originalPrice && parseFloat(req.body.originalPrice) < 0) {
        errors.push('Original price must be a positive number');
    }

    // Stock validation
    if (req.body.stock !== undefined) {
        if (isNaN(req.body.stock) || parseInt(req.body.stock) < 0) {
            errors.push('Stock must be a non-negative integer');
        }
    }

    // Rating validation
    if (req.body.rating !== undefined) {
        const rating = parseFloat(req.body.rating);
        if (isNaN(rating) || rating < 0 || rating > 5) {
            errors.push('Rating must be between 0 and 5');
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    next();
};

// Validate category data
exports.validateCategory = (req, res, next) => {
    const { name, slug } = req.body;
    const errors = [];

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
        errors.push('Name is required');
    }

    if (!slug || typeof slug !== 'string' || slug.trim().length === 0) {
        errors.push('Slug is required');
    }

    // Slug format validation (lowercase, hyphens, alphanumeric)
    if (slug && !/^[a-z0-9-]+$/.test(slug)) {
        errors.push('Slug must contain only lowercase letters, numbers, and hyphens');
    }

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    next();
};

// Validate order data
exports.validateOrder = (req, res, next) => {
    const { items, shippingAddress, totalAmount } = req.body;
    const errors = [];

    if (!items || !Array.isArray(items) || items.length === 0) {
        errors.push('Items array is required and must not be empty');
    }

    if (items && Array.isArray(items)) {
        items.forEach((item, index) => {
            // Accept both numeric IDs and UUID strings
            if (!item.id) {
                errors.push(`Item ${index}: Product ID is required`);
            }
            if (!item.quantity || isNaN(item.quantity) || item.quantity <= 0) {
                errors.push(`Item ${index}: Quantity must be a positive number`);
            }
            if (item.price === undefined || item.price === null || isNaN(item.price) || item.price < 0) {
                errors.push(`Item ${index}: Price must be a non-negative number`);
            }
        });
    }

    if (!shippingAddress || typeof shippingAddress !== 'string' || shippingAddress.trim().length < 10) {
        errors.push('Shipping address is required and must be at least 10 characters');
    }

    if (totalAmount === undefined || totalAmount === null || isNaN(totalAmount) || totalAmount <= 0) {
        errors.push('Total amount must be a positive number');
    }

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    next();
};

// Validate email format
exports.validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Sanitize input (prevent XSS)
exports.sanitizeInput = (str) => {
    if (typeof str !== 'string') return str;
    return str
        .replace(/[<>]/g, '') // Remove < and >
        .trim();
};

// Validate pagination params
exports.validatePagination = (req, res, next) => {
    const { page, limit } = req.query;

    if (page && (isNaN(page) || parseInt(page) < 1)) {
        return res.status(400).json({ error: 'Page must be a positive integer' });
    }

    if (limit && (isNaN(limit) || parseInt(limit) < 1 || parseInt(limit) > 100)) {
        return res.status(400).json({ error: 'Limit must be between 1 and 100' });
    }

    next();
};
