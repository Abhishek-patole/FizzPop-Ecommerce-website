const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');

// Protect all routes with authMiddleware (ensure admin check logic is present or added)
// NOTE: authMiddleware currently just checks existence of user. 
// Ideally, we should add an 'adminOnly' middleware or check role in controller. 
// For now, let's assume authMiddleware attaches user and we'll rely on controller logic or ensure authMiddleware is enough if it processes roles.
// Looking at authMiddleware (previous context), it decrypts token. User role is in token. 
// Let's add an inline middleware to check for admin role here for extra safety.

const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admins only.' });
    }
};

router.use(authMiddleware);
router.use(adminOnly);

router.get('/', customerController.getAllCustomers);
router.get('/:id', customerController.getCustomerById);
router.put('/:id', customerController.updateCustomer);
router.delete('/:id', customerController.deleteCustomer);

module.exports = router;
