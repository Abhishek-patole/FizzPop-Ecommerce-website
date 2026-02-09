const { query } = require('../config/db');

// Get all customers
exports.getAllCustomers = async (req, res) => {
    try {
        const result = await query(
            'SELECT id, name, email, role, phone, address, city, country, status, notes, created_at FROM users WHERE role = $1 ORDER BY created_at DESC',
            ['user']
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Get Customers Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

// Get customer by ID
exports.getCustomerById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await query(
            'SELECT id, name, email, role, phone, address, city, country, status, notes, created_at FROM users WHERE id = $1 AND role = $2',
            [id, 'user']
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Get Customer Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

// Update customer
exports.updateCustomer = async (req, res) => {
    const { id } = req.params;
    const { name, email, phone, address, city, country, status, notes } = req.body;

    try {
        // Validation (simplified)
        if (!name || !email) {
            return res.status(400).json({ error: 'Name and email are required' });
        }

        const result = await query(
            `UPDATE users 
             SET name = $1, email = $2, phone = $3, address = $4, city = $5, country = $6, status = $7, notes = $8 
             WHERE id = $9 AND role = $10 
             RETURNING id, name, email, role, phone, address, city, country, status, notes`,
            [name, email, phone, address, city, country, status, notes, id, 'user']
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Update Customer Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};

// Delete customer
exports.deleteCustomer = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await query('DELETE FROM users WHERE id = $1 AND role = $2 RETURNING id', [id, 'user']);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        res.json({ message: 'Customer deleted successfully' });
    } catch (err) {
        console.error('Delete Customer Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
};
