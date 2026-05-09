const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus
} = require('../controllers/orderController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/roleMiddleware');
const { validateOrder } = require('../middleware/validationMiddleware');
const { generalLimiter } = require('../middleware/rateLimitMiddleware');

// User routes
router.get('/', authenticateToken, generalLimiter, getOrders);
router.get('/:id', authenticateToken, generalLimiter, getOrder);
router.post('/', authenticateToken, validateOrder, createOrder);

// Admin routes
router.put('/:id/status', authenticateToken, authorizeRole('admin'), updateOrderStatus);

module.exports = router;