# Pet Shop Admin Role Implementation Guide

This guide explains how to implement and use the admin role system in your Pet Shop application.

## Features Added

✅ **Admin Role System**
- Users can have two roles: `user` (default) or `admin`
- Admin users can access the admin dashboard

✅ **Product Management (Admin Only)**
- Add new products
- Edit existing products
- Delete products
- View all products in admin dashboard

✅ **Admin Dashboard**
- Dedicated admin panel at `/admin` route
- Table view of all products
- Inline forms for adding and editing products
- Quick delete buttons for each product

## Database Setup

### 1. Create Database
```sql
CREATE DATABASE IF NOT EXISTS petshop_db;
USE petshop_db;
```

### 2. Run Setup Script
Visit `http://localhost/petshop_api/setup.php` in your browser to automatically:
- Create `users` table with `role` column
- Create `products` table
- Create default admin user with credentials:
  - **Email:** admin@petshop.com
  - **Password:** admin123
- Insert sample products

## Frontend Setup

### 1. Update Main Entry Point
The `main.tsx` has been updated to include `UserProvider` for managing user authentication and role information.

### 2. UserContext
A new `UserContext.tsx` file manages global user state:
```typescript
export type User = {
  username: string;
  role: "user" | "admin";
};
```

Use the `useUser()` hook to access user information in any component.

### 3. New Routes Added
- `/admin` - Admin dashboard (admin only)
- All existing routes remain functional

## Components Updated/Created

### Created Components
- **Admin.tsx** - Admin dashboard with product management interface
- **UserContext.tsx** - Global user state management

### Updated Components
- **Navbar.tsx** - Shows "Admin" link for admin users
- **ProductCard.tsx** - Shows edit/delete buttons for admins
- **Products.tsx** - Fetches products from backend, shows add form for admins
- **Login.tsx** - Uses UserContext for authentication
- **Profile.tsx** - Shows user role information
- **App.tsx** - Added `/admin` route
- **main.tsx** - Added UserProvider wrapper

## Backend API Endpoints

### Get Products
```
GET /petshop_api/get_products.php
Response: { status: "success", products: [...] }
```

### Add Product (Admin Only)
```
POST /petshop_api/add_product.php
Body: { title, price, description, image }
Requires: User with admin role
Response: { status: "success", product_id: ... }
```

### Edit Product (Admin Only)
```
POST /petshop_api/edit_product.php
Body: { id, title, price, description, image }
Requires: User with admin role
Response: { status: "success" }
```

### Delete Product (Admin Only)
```
POST /petshop_api/delete_product.php
Body: { id }
Requires: User with admin role
Response: { status: "success" }
```

### Check Auth (Updated)
```
GET /petshop_api/check_auth.php
Response: { status: "logged_in", username: "...", role: "admin"|"user" }
```

## Backend Files Modified

- **register.php** - Added role parameter (defaults to "user")
- **login.php** - Returns user role in response
- **check_auth.php** - Includes role in authentication response

## Backend Files Created

- **setup.php** - Database initialization and seeding
- **get_products.php** - Fetch all products
- **add_product.php** - Add new product (admin only)
- **edit_product.php** - Edit product (admin only)
- **delete_product.php** - Delete product (admin only)

## How to Use

### For Admin Users

1. **Login with Admin Account**
   - Email: admin@petshop.com
   - Password: admin123

2. **Access Admin Dashboard**
   - Click "Admin" button in navbar
   - Or visit `/admin` directly

3. **Manage Products**
   - Click "Add New Product" to create products
   - Click "Edit" to modify product details
   - Click "Delete" to remove products

### For Regular Users

1. **Browse Products**
   - Visit `/products` page
   - Products are fetched from the database
   - Add items to cart as usual

2. **Cannot Access Admin**
   - Admin dashboard is only visible to admin users
   - Attempting to access `/admin` redirects to home page

## Creating Additional Admin Users

### Option 1: Via Registration + Manual Role Update
Register new user, then update database:
```sql
UPDATE users SET role='admin' WHERE email='newemail@example.com';
```

### Option 2: Direct Database Insert
```sql
INSERT INTO users (username, email, password, role) 
VALUES ('NewAdmin', 'newadmin@example.com', PASSWORD('password123'), 'admin');
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

### Products Table
```sql
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)
```

## Security Notes

⚠️ **Important for Production:**

1. **Change Default Password** - Change admin@petshop.com password after setup
2. **SQL Injection Prevention** - Backend uses `real_escape_string()` (consider parametrized queries for production)
3. **CORS Configuration** - Currently allows localhost:5173, update for production
4. **Session Security** - Ensure PHP secure session settings in production
5. **Input Validation** - Add additional validation on both frontend and backend
6. **Authentication** - All admin endpoints verify session and role before processing

## Testing

### Test Admin Features
1. Setup database using setup.php
2. Login with admin@petshop.com / admin123
3. Navigate to Admin dashboard
4. Try adding, editing, and deleting products
5. Verify changes appear on Products page

### Test User Features
1. Register new regular user
2. Login and browse products
3. Verify cannot access admin dashboard
4. Verify can add items to cart

## Troubleshooting

**Admin link doesn't appear:**
- Check if logged in (verify in browser console)
- Verify user role is "admin" in database

**Can't add/edit/delete products:**
- Verify admin user is logged in
- Check browser console for errors
- Verify CORS headers in PHP files

**Products not loading:**
- Check get_products.php returns valid JSON
- Verify products table exists in database
- Check browser network tab for API response

**Admin page redirects to home:**
- Verify user is logged in
- Verify user role is "admin"
- Check UserContext is properly initialized

