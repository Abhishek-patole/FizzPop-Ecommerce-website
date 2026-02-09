const express = require('express');
const router = express.Router();
const sectionController = require('../controllers/sectionController');
const authMiddleware = require('../middleware/authMiddleware');

// Helper middleware to check admin role
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admins only.' });
    }
};

// Public routes
router.get('/', sectionController.getAllSections);

// Admin-only routes (protected)
router.post('/', authMiddleware, adminOnly, sectionController.createSection);
router.put('/:id', authMiddleware, adminOnly, sectionController.updateSection);
router.delete('/:id', authMiddleware, adminOnly, sectionController.deleteSection);
router.patch('/:id/toggle-visibility', authMiddleware, adminOnly, sectionController.toggleVisibility);
router.post('/reorder', authMiddleware, adminOnly, sectionController.reorderSections);

module.exports = router;
