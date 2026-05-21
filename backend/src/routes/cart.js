const express = require('express');
const { query } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const router = express.Router();

// All cart routes require auth
router.use(authMiddleware);

// GET /api/cart
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT ci.id, ci.quantity, ci.created_at,
              p.id as product_id, p.name, p.price, p.original_price, p.stock
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = $1`,
      [req.user.userId]
    );
    res.json({ items: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cart', detail: err.message });
  }
});

// POST /api/cart
router.post('/', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId is required' });

    await query(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + $3`,
      [req.user.userId, productId, quantity]
    );
    res.status(201).json({ message: 'Added to cart' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add to cart', detail: err.message });
  }
});

// PATCH /api/cart/:itemId
router.patch('/:itemId', async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'quantity must be >= 1' });
    }
    await query(
      'UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3',
      [quantity, req.params.itemId, req.user.userId]
    );
    res.json({ message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update cart', detail: err.message });
  }
});

// DELETE /api/cart/:itemId
router.delete('/:itemId', async (req, res) => {
  try {
    await query(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2',
      [req.params.itemId, req.user.userId]
    );
    res.json({ message: 'Removed from cart' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove from cart', detail: err.message });
  }
});

module.exports = router;
