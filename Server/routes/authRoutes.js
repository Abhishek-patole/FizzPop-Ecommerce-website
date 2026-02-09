const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Signup Route
router.post('/signup', authController.signup);

// Login Route
router.post('/login', authController.login);

// Admin Login Route
router.post('/admin/login', authController.adminLogin);

// Update Profile Route
router.put('/profile', require('../middleware/authMiddleware'), authController.updateProfile);

module.exports = router;
