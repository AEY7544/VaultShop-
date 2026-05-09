const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const path = require('path');

// Load secret configuration values from .env
require('dotenv').config();

const connectDB = require('./config/database');
const securityLogger = require('./utils/logger');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const cartRoutes = require('./routes/cartRoutes');

// Import middleware
const { generalLimiter } = require('./middleware/rateLimitMiddleware');
const { csrfProtection, attachCsrfToken } = require('./middleware/csrfMiddleware');

const app = express();

// -----------------------------------------------------------------------------
// Application setup and security middleware
// -----------------------------------------------------------------------------

// Connect to database only when not running tests
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// Rate limiting to slow down brute force and abusive requests
app.use(generalLimiter);

// Core request parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Enable proxy trust when app runs behind a reverse proxy so secure cookie flags work correctly.
if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

// CSRF protection for API routes using signed cookie tokens.
app.use('/api', csrfProtection, attachCsrfToken);

// Logging
app.use(securityLogger);

// Static files
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);

// CSRF token endpoint
app.get('/api/csrf-token', (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// Frontend routes
app.get('/', (req, res) => {
  res.render('index');
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.get('/register', (req, res) => {
  res.render('register');
});

app.get('/products', (req, res) => {
  res.render('products');
});

app.get('/cart', (req, res) => {
  res.render('cart');
});

app.get('/orders', (req, res) => {
  res.render('orders');
});

app.get('/admin', (req, res) => {
  res.render('admin');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // CSRF error
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ message: 'CSRF token validation failed' });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ message: 'Validation error', errors });
  }

  // Expired or invalid JWT
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Malformed JSON payload' });
  }

  // Default error
  res.status(err.status || 500).json({ 
    message: process.env.NODE_ENV === 'production' 
      ? 'Something went wrong' 
      : err.message 
  });
});

// 404 handler
app.use('*', (req, res) => {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({ message: 'Endpoint not found' });
  }

  res.status(404).render('404');
});

module.exports = app;