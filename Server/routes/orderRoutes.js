const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateOrder } = require('../middleware/validationMiddleware');

// Middleware to check for Admin role
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admins only.' });
    }
};

// All routes here require authentication
router.use(authMiddleware);

// POST /api/orders - Create a new order
router.post('/', validateOrder, orderController.createOrder);

// GET /api/orders/my-orders - Get logged-in user's orders
router.get('/my-orders', orderController.getUserOrders);

// ADMIN ROUTES
// GET /api/orders/admin/all - Get all orders
router.get('/admin/all', adminOnly, orderController.getAllOrders);

// PUT /api/orders/admin/:id/status - Update order status
router.put('/admin/:id/status', adminOnly, orderController.updateOrderStatus);

module.exports = router;
