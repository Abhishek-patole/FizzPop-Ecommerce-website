const { query, pool } = require('../config/db');

// Create a new order (with transaction)
exports.createOrder = async (req, res) => {
    const userId = req.user.id; // From authMiddleware
    const { items, totalAmount, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
    }

    if (!shippingAddress) {
        return res.status(400).json({ error: 'Shipping address is required' });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Convert totalAmount to number if string
        const total = parseFloat(totalAmount);

        // 2. Insert into orders table
        const orderResult = await client.query(
            `INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, status)
             VALUES ($1, $2, $3, $4, 'pending')
             RETURNING *`,
            [userId, total, shippingAddress, paymentMethod || 'cod']
        );
        const order = orderResult.rows[0];

        // 3. Insert into order_items table
        for (const item of items) {
            // Verify product exists and has sufficient stock
            const productCheck = await client.query(
                'SELECT id, stock, price FROM products WHERE id = $1',
                [item.id]
            );

            if (productCheck.rows.length === 0) {
                throw new Error(`Product with ID ${item.id} not found`);
            }

            const product = productCheck.rows[0];

            if (product.stock < item.quantity) {
                throw new Error(`Insufficient stock for product ID ${item.id}`);
            }

            // Insert order item
            await client.query(
                `INSERT INTO order_items (order_id, product_id, quantity, price)
                 VALUES ($1, $2, $3, $4)`,
                [order.id, item.id, item.quantity, item.price]
            );

            // Update product stock
            await client.query(
                `UPDATE products SET stock = stock - $1 WHERE id = $2`,
                [item.quantity, item.id]
            );
        }

        await client.query('COMMIT');

        res.status(201).json({ message: 'Order placed successfully', order });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Create Order Error:', err);
        res.status(500).json({ error: err.message || 'Failed to create order' });
    } finally {
        client.release();
    }
};

// Get User's Orders (with items)
exports.getUserOrders = async (req, res) => {
    const userId = req.user.id;
    try {
        // Fetch orders with items
        const ordersResult = await query(
            `SELECT o.*, 
                    COALESCE(
                        json_agg(
                            json_build_object(
                                'id', oi.id,
                                'productId', oi.product_id,
                                'quantity', oi.quantity,
                                'price', oi.price,
                                'productName', p.name,
                                'productImage', p.image
                            )
                        ) FILTER (WHERE oi.id IS NOT NULL),
                        '[]'
                    ) as items
             FROM orders o
             LEFT JOIN order_items oi ON o.id = oi.order_id
             LEFT JOIN products p ON oi.product_id::uuid = p.id
             WHERE o.user_id = $1
             GROUP BY o.id
             ORDER BY o.created_at DESC`,
            [userId]
        );

        res.json(ordersResult.rows);
    } catch (err) {
        console.error('Get User Orders Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get all orders (Admin)
exports.getAllOrders = async (req, res) => {
    try {
        // Join with users table to get customer name and order items
        const result = await query(
            `SELECT o.*, 
                    u.name as user_name, 
                    u.email as user_email,
                    COALESCE(
                        json_agg(
                            json_build_object(
                                'id', oi.id,
                                'productId', oi.product_id,
                                'quantity', oi.quantity,
                                'price', oi.price,
                                'productName', p.name,
                                'productImage', p.image
                            )
                        ) FILTER (WHERE oi.id IS NOT NULL),
                        '[]'
                    ) as items
             FROM orders o
             JOIN users u ON o.user_id = u.id
             LEFT JOIN order_items oi ON o.id = oi.order_id
             LEFT JOIN products p ON oi.product_id::uuid = p.id
             GROUP BY o.id, u.name, u.email
             ORDER BY o.created_at DESC`
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Get All Orders Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update Order Status (Admin)
exports.updateOrderStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        const result = await query(
            `UPDATE orders SET status = $1 WHERE id = $2 RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Update Order Status Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
