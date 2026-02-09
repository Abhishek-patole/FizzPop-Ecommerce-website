# FizzFlow E-Commerce Platform

A full-stack e-commerce application for a beverage company, built with Next.js, Express, and PostgreSQL.

## 🏗️ Tech Stack

### Frontend
- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Axios** - HTTP client
- **React Context** - State management

### Backend
- **Node.js & Express** - Server framework
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## 📁 Project Structure

```
├── client/                 # Frontend Next.js application
│   ├── app/               # Next.js app directory (pages/routes)
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # Context providers (Auth, Cart, Products)
│   │   ├── types/         # TypeScript type definitions
│   │   └── hooks/         # Custom React hooks
│   └── public/            # Static assets
│
└── Server/                # Backend Express application
    ├── controllers/       # Business logic
    ├── routes/           # API route definitions
    ├── middleware/       # Custom middleware (auth, validation, rate limiting)
    ├── config/           # Configuration files (database)
    └── scripts/          # Database setup and seed scripts
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher)
- **PostgreSQL** (v14 or higher)
- **npm** or **yarn**

### 1. Database Setup

1. Install and start PostgreSQL
2. Create a database:
```sql
CREATE DATABASE fizzflow_db;
```

3. Configure environment variables:
```bash
cd Server
cp .env.example .env
```

4. Edit `Server/.env` with your database credentials:
```env
PG_USER=postgres
PG_PASSWORD=your_password
PG_DATABASE=fizzflow_db
PG_HOST=localhost
PG_PORT=5432

JWT_SECRET=your_super_secret_jwt_key_change_in_production
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

5. Initialize database tables:
```bash
cd Server
node scripts/init_database.js
```

6. Seed sample data (optional but recommended):
```bash
node scripts/seed_database.js
```

7. Create an admin user:
```bash
node scripts/create_admin.js
```

### 2. Backend Setup

```bash
cd Server
npm install
npm run dev
```

Server will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Client will run on `http://localhost:3000`

## 🔐 Default Credentials

After running `create_admin.js`, you can login with:
- **Email**: See `admin_credentials.txt` in the root directory
- **Password**: As specified during admin creation

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/admin/login` - Admin login
- `PUT /api/auth/profile` - Update profile (authenticated)

### Product Endpoints
- `GET /api/products` - Get all products (public)
- `GET /api/products/:id` - Get single product (public)
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)
- `PATCH /api/products/:id/toggle-visibility` - Toggle visibility (admin only)

### Category Endpoints
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

### Order Endpoints
- `POST /api/orders` - Create order (authenticated)
- `GET /api/orders/my-orders` - Get user's orders (authenticated)
- `GET /api/orders/admin/all` - Get all orders (admin only)
- `PUT /api/orders/admin/:id/status` - Update order status (admin only)

### Customer Management (Admin Only)
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

## 🛡️ Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcryptjs with salt rounds
- **Rate Limiting** - Prevents brute force attacks
- **Input Validation** - Server-side validation middleware
- **SQL Injection Protection** - Parameterized queries
- **CORS Configuration** - Restricted origins
- **Environment Variables** - Sensitive data protection

## 🔧 Development Scripts

### Backend (Server/)
```bash
npm run dev      # Start with nodemon (auto-reload)
npm start        # Start production server
```

### Frontend (client/)
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
```

### Database Scripts (Server/scripts/)
```bash
node scripts/init_database.js        # Initialize all tables
node scripts/seed_database.js        # Populate sample data
node scripts/create_admin.js         # Create admin user
node scripts/update_users_table.js   # Add customer fields to users table
```

## 🎨 Features

### User Features
- ✅ Product browsing and filtering
- ✅ Shopping cart management
- ✅ User authentication (signup/login)
- ✅ Order placement
- ✅ Order history viewing
- ✅ Profile management

### Admin Features
- ✅ Product management (CRUD)
- ✅ Category management
- ✅ Order management
- ✅ Customer management
- ✅ Inventory tracking
- ✅ Dashboard analytics

## 🐛 Common Issues & Solutions

### Issue: Database connection failed
**Solution**: Verify PostgreSQL is running and credentials in `.env` are correct

### Issue: Port already in use
**Solution**: Change PORT in `.env` or kill the process using the port:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill
```

### Issue: JWT token invalid
**Solution**: Clear localStorage in browser and login again

### Issue: CORS errors
**Solution**: Verify `FRONTEND_URL` in `.env` matches your frontend URL

## 📝 Environment Variables Reference

### Server/.env
```env
# Database
PG_USER=postgres
PG_PASSWORD=your_password
PG_HOST=localhost
PG_DATABASE=fizzflow_db
PG_PORT=5432

# Server
PORT=5000
NODE_ENV=development

# Security
JWT_SECRET=your_secret_key

# CORS
FRONTEND_URL=http://localhost:3000
```

### client/.env.local
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

## 🚢 Deployment

### Backend Deployment
1. Set `NODE_ENV=production` in environment
2. Update `JWT_SECRET` with a strong secret
3. Configure production database credentials
4. Set `FRONTEND_URL` to production domain
5. Run `npm start`

### Frontend Deployment
1. Update `NEXT_PUBLIC_BACKEND_URL` to production API URL
2. Run `npm run build`
3. Deploy `.next` folder to hosting service

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email your-email@example.com or open an issue in the repository.

---

**Built with ❤️ using Modern Web Technologies**
