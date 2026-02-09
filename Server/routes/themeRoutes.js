const express = require('express');
const router = express.Router();
const themeController = require('../controllers/themeController');
const authMiddleware = require('../middleware/authMiddleware');

// Admin only check
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Admin access required' });
    }
};

// Public routes
router.get('/', themeController.getThemeSettings);

// Admin routes
router.put('/', authMiddleware, adminOnly, themeController.updateThemeSettings);
router.post('/reset', authMiddleware, adminOnly, themeController.resetTheme);

module.exports = router;
