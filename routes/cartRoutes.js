const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} = require('../controllers/cartController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { generalLimiter } = require('../middleware/rateLimitMiddleware');

// All cart routes require authentication
router.get('/', authenticateToken, generalLimiter, getCart);
router.post('/add', authenticateToken, generalLimiter, addToCart);
router.put('/item/:productId', authenticateToken, generalLimiter, updateCartItem);
router.delete('/item/:productId', authenticateToken, generalLimiter, removeFromCart);
router.delete('/', authenticateToken, generalLimiter, clearCart);

module.exports = router;