# Secure E-Commerce System

A secure full-stack e-commerce web application built with Node.js, Express, MongoDB, and simple HTML/CSS/JS frontend.

## Features

- User registration and login with JWT authentication
- Password hashing with bcrypt
- Role-based access control (Admin, User)
- Product browsing and management
- Shopping cart functionality
- Order placement and management
- Admin panel for product and order management
- Comprehensive security measures

## Security Features

- **Input Validation**: Server-side validation using express-validator
- **XSS Prevention**: Input sanitization with sanitize-html
- **CSRF Protection**: CSRF tokens for state-changing operations
- **Rate Limiting**: Prevents brute-force attacks
- **Secure Authentication**: JWT tokens with HTTP-only cookies
- **Password Security**: bcrypt hashing with salt rounds
- **Error Handling**: No sensitive information leakage
- **Logging**: Basic user action logging
- **Helmet**: Security headers

## Project Structure

```
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── productController.js # Product management
│   ├── orderController.js   # Order management
│   └── cartController.js    # Cart functionality
├── middleware/
│   ├── authMiddleware.js    # JWT authentication
│   ├── roleMiddleware.js    # Role-based access
│   ├── validationMiddleware.js # Input validation
│   ├── rateLimitMiddleware.js # Rate limiting
│   └── csrfMiddleware.js    # CSRF protection
├── models/
│   ├── User.js              # User schema
│   ├── Product.js           # Product schema
│   ├── Order.js             # Order schema
│   └── Cart.js              # Cart schema
├── routes/
│   ├── authRoutes.js        # Auth endpoints
│   ├── productRoutes.js     # Product endpoints
│   ├── orderRoutes.js       # Order endpoints
│   └── cartRoutes.js        # Cart endpoints
├── utils/
│   └── logger.js            # Logging utility
├── views/                   # EJS templates
├── public/                  # Static files (CSS, JS)
├── tests/
│   └── security.test.js     # Security tests
├── app.js                   # Main application
├── server.js                # Server startup
└── package.json
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd secure-ecommerce
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your_super_secret_jwt_key_here
   SESSION_SECRET=your_super_secret_session_key_here
   CSRF_SECRET=your_csrf_secret_here
   NODE_ENV=development
   ```

4. **Start MongoDB**

   Make sure MongoDB is running on your system.

   > Note: When running tests, the app uses `NODE_ENV=test` and `mongodb-memory-server` to avoid requiring a local MongoDB instance.

5. **Run the application**
   ```bash
   npm start
   ```

   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

6. **Access the application**

   Open your browser and go to `http://localhost:3000`

## Running Security Tests

The project includes comprehensive security tests using Jest and Supertest.

```bash
npm test
```

The tests run with `NODE_ENV=test` and use an in-memory MongoDB instance via `mongodb-memory-server`.

The security tests cover:
- SQL injection attempts
- XSS prevention
- Unauthorized access protection
- Role-based access control
- CSRF protection
- Input validation
- Rate limiting

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/item/:productId` - Update cart item quantity
- `DELETE /api/cart/item/:productId` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status (Admin only)

## Default Admin Account

After starting the application, you can create an admin account by registering a user and then manually updating their role in the database, or modify the registration logic to allow admin creation.

## Security Notes

- All passwords are hashed using bcrypt with 12 salt rounds
- JWT tokens expire after 7 days
- CSRF protection is enabled for all state-changing operations
- Rate limiting prevents brute-force attacks (5 attempts per 15 minutes for auth)
- Input validation prevents malicious data entry
- XSS prevention sanitizes user inputs
- Error messages don't leak sensitive information
- Security headers are set via Helmet

## Technologies Used

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT, bcrypt
- **Security**: Helmet, express-rate-limit, csurf, sanitize-html
- **Validation**: express-validator
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Templates**: EJS
- **Testing**: Jest, Supertest
- **Logging**: Morgan

## License

This project is for educational purposes demonstrating secure web application development practices.