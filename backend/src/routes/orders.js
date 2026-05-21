const express = require('express');
const { query } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

router.use(authMiddleware);

// POST /api/orders - Checkout
router.post('/', async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    // Get cart items
    const cartResult = await query(
      `SELECT ci.quantity, p.id as product_id, p.name, p.price, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = $1`,
      [req.user.userId]
    );

    if (cartResult.rows.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Check stock
    for (const item of cartResult.rows) {
      if (item.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${item.name}` });
      }
    }

    const total = cartResult.rows.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const items = cartResult.rows.map(item => ({
      productId: item.product_id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    // Create order
    const orderResult = await query(
      `INSERT INTO orders (user_id, total, items, shipping_address, status)
       VALUES ($1, $2, $3, $4, 'confirmed') RETURNING *`,
      [req.user.userId, total, JSON.stringify(items), JSON.stringify(shippingAddress || {})]
    );

    // Clear cart
    await query('DELETE FROM cart_items WHERE user_id = $1', [req.user.userId]);

    // Update stock
    for (const item of cartResult.rows) {
      await query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    res.status(201).json({ order: orderResult.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Checkout failed', detail: err.message });
  }
});

// GET /api/orders
router.get('/', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json({ orders: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders', detail: err.message });
  }
});

module.exports = router;
