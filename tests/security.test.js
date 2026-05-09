const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/User');
const Product = require('../models/Product');

describe('Security Tests', () => {
  let server;
  let guestAgent;
  let userAgent;
  let adminAgent;
  let guestCsrfToken;
  let userCsrfToken;
  let adminCsrfToken;

  beforeAll(async () => {
    jest.setTimeout(30000);

    // Start in-memory MongoDB for tests
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    server = app.listen(0); // Random port
    guestAgent = request.agent(server);
    userAgent = request.agent(server);
    adminAgent = request.agent(server);

    // Get CSRF tokens for agents
    const guestCsrfResponse = await guestAgent.get('/api/csrf-token');
    guestCsrfToken = guestCsrfResponse.body.csrfToken;

    const userCsrfResponse = await userAgent.get('/api/csrf-token');
    userCsrfToken = userCsrfResponse.body.csrfToken;

    const adminCsrfResponse = await adminAgent.get('/api/csrf-token');
    adminCsrfToken = adminCsrfResponse.body.csrfToken;

    // Create test users
    const user = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      role: 'user'
    });
    await user.save();

    const admin = new User({
      username: 'testadmin',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });
    await admin.save();

    // Login as user
    await userAgent
      .post('/api/auth/login')
      .set('CSRF-Token', userCsrfToken)
      .send({ email: 'test@example.com', password: 'password123' });

    // Login as admin
    await adminAgent
      .post('/api/auth/login')
      .set('CSRF-Token', adminCsrfToken)
      .send({ email: 'admin@example.com', password: 'password123' });

    // Create test product
    const product = new Product({
      name: 'Test Product',
      description: 'A test product',
      price: 10.99,
      category: 'Test',
      stock: 100,
      createdBy: admin._id
    });
    await product.save();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    if (mongoServer) await mongoServer.stop();
    server.close();
  });

  describe('SQL Injection Test', () => {
    test('should block login bypass attempt with SQL injection', async () => {
      const maliciousPayload = {
        email: "' OR '1'='1' --",
        password: "anything"
      };

      const response = await guestAgent
        .post('/api/auth/login')
        .set('CSRF-Token', guestCsrfToken)
        .send(maliciousPayload);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Validation failed');
    });
  });

  describe('XSS Test', () => {
    test('should sanitize script injection in product input', async () => {
      const maliciousProduct = {
        name: 'XSS Test Product',
        description: '<script>alert("XSS")</script><p>Safe content</p>',
        price: 10.99,
        category: 'Test',
        stock: 100
      };

      const response = await adminAgent
        .post('/api/products')
        .set('CSRF-Token', adminCsrfToken)
        .send(maliciousProduct);

      expect(response.status).toBe(201);

      // Check that script tags are removed but safe tags remain
      const savedProduct = await Product.findOne({ name: 'XSS Test Product' });
      expect(savedProduct.description).not.toContain('<script>');
      expect(savedProduct.description).toContain('<p>Safe content</p>');
    });
  });

  describe('Unauthorized Access Test', () => {
    test('should return 401 for protected route without token', async () => {
      const response = await guestAgent
        .get('/api/auth/profile');

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Access denied. No token provided.');
    });
  });

  describe('Role-based Access Test', () => {
    test('should return 403 when user accesses admin route', async () => {
      const response = await userAgent
        .post('/api/products')
        .set('CSRF-Token', userCsrfToken)
        .send({
          name: 'Unauthorized Product',
          description: 'Should not be created',
          price: 5.99,
          category: 'Test',
          stock: 10
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toBe('Access denied. Insufficient permissions.');
    });
  });

  describe('CSRF Protection Test', () => {
    test('should block request without CSRF token', async () => {
      const response = await adminAgent
        .post('/api/products')
        .send({
          name: 'CSRF Test Product',
          description: 'Should be blocked',
          price: 15.99,
          category: 'Test',
          stock: 50
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toBe('CSRF token validation failed');
    });
  });

  describe('Input Validation Test', () => {
    test('should return 400 for invalid product data', async () => {
      const invalidProduct = {
        name: '', // Empty name
        description: 'Valid description',
        price: 'not-a-number', // Invalid price
        category: 'Test',
        stock: -5 // Negative stock
      };

      const response = await adminAgent
        .post('/api/products')
        .set('CSRF-Token', adminCsrfToken)
        .send(invalidProduct);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toBeDefined();
    });

    test('should return 400 for invalid registration data', async () => {
      const invalidUser = {
        username: 'us', // Too short
        email: 'invalid-email', // Invalid email
        password: '123' // Too short
      };

      const response = await guestAgent
        .post('/api/auth/register')
        .set('CSRF-Token', guestCsrfToken)
        .send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toBeDefined();
    });
  });

  describe('Rate Limiting Test', () => {
    test('should block excessive login attempts', async () => {
      // Make multiple login attempts
      const attempts = [];
      for (let i = 0; i < 6; i++) {
        attempts.push(
          guestAgent
            .post('/api/auth/login')
            .set('CSRF-Token', guestCsrfToken)
            .send({ email: 'wrong@example.com', password: 'wrong' })
        );
      }

      const responses = await Promise.all(attempts);
      const lastResponse = responses[responses.length - 1];

      // At least one should be rate limited
      const rateLimited = responses.some(r => r.status === 429);
      expect(rateLimited).toBe(true);
    });
  });
});