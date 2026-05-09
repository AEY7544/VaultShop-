const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRole } = require('../middleware/roleMiddleware');
const { validateProduct } = require('../middleware/validationMiddleware');
const { generalLimiter } = require('../middleware/rateLimitMiddleware');

// Public routes
router.get('/', generalLimiter, getProducts);
router.get('/:id', generalLimiter, getProduct);

// Admin only routes
router.post('/', authenticateToken, authorizeRole('admin'), validateProduct, createProduct);
router.put('/:id', authenticateToken, authorizeRole('admin'), validateProduct, updateProduct);
router.delete('/:id', authenticateToken, authorizeRole('admin'), deleteProduct);

module.exports = router;