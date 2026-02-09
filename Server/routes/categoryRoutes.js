const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateCategory } = require('../middleware/validationMiddleware');

// Helper middleware to check admin role
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admins only.' });
    }
};

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);

// Admin-only routes (protected)
router.post('/', authMiddleware, adminOnly, validateCategory, categoryController.createCategory);
router.put('/:id', authMiddleware, adminOnly, validateCategory, categoryController.updateCategory);
router.delete('/:id', authMiddleware, adminOnly, categoryController.deleteCategory);
router.patch('/:id/toggle-visibility', authMiddleware, adminOnly, categoryController.toggleVisibility);

module.exports = router;
