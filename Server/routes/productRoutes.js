const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateProduct } = require('../middleware/validationMiddleware');

// Helper middleware to check admin role
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admins only.' });
    }
};

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Admin-only routes (protected)
router.post('/', authMiddleware, adminOnly, validateProduct, productController.createProduct);
router.put('/:id', authMiddleware, adminOnly, validateProduct, productController.updateProduct);
router.delete('/:id', authMiddleware, adminOnly, productController.deleteProduct);
router.patch('/:id/toggle-visibility', authMiddleware, adminOnly, productController.toggleVisibility);

module.exports = router;
