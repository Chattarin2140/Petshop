# Quick Start Guide - Admin Role Setup

## ⚡ Get Started in 3 Steps

### Step 1: Initialize Database
1. Make sure XAMPP is running
2. Visit: `http://localhost/petshop_api/setup.php`
3. You should see a success message with admin credentials

### Step 2: Start the Application
```bash
cd "c:\Users\RInnnn\Desktop\Pet shop\petshop"
npm run dev
```
The app will run at `http://localhost:5173`

### Step 3: Login as Admin
- Email: `admin@petshop.com`
- Password: `admin123`

## 🚀 What You Can Now Do

### As Admin User:
1. **Navigate to Admin Dashboard**
   - Click "Admin" button in top navbar
   - Or go to `http://localhost:5173/admin`

2. **Add Products**
   - Click "Add New Product" button
   - Fill in title, price, description, and image URL
   - Click "Add Product"

3. **Edit Products**
   - Click "Edit" button next to any product
   - Update the fields
   - Click "Update Product"

4. **Delete Products**
   - Click "Delete" button next to any product
   - Confirm deletion

5. **View Products in Products Page**
   - Products immediately appear on `/products` page
   - You'll see Edit/Delete buttons on product cards

### As Regular User:
1. **Register Account**
   - Email and password

2. **Browse Products**
   - View all products on `/products` page

3. **Shop**
   - Add items to cart
   - Complete purchase

## 📊 Admin Features Added

| Feature | Location | Description |
|---------|----------|-------------|
| Admin Dashboard | `/admin` | Manage all products in a table view |
| Add Product | Admin Dashboard | Create new products |
| Edit Product | Admin Dashboard | Modify existing product details |
| Delete Product | Admin Dashboard | Remove products |
| Product Table | Admin Dashboard | View all products with actions |
| Admin Link | Navbar | Visible only to admin users |

## 🔐 Admin Default Credentials

**Email:** admin@petshop.com  
**Password:** admin123

⚠️ Change this password in production!

## 📁 Files Created/Modified

### Created Files:
- `src/UserContext.tsx` - User role management
- `src/Admin.tsx` - Admin dashboard
- `petshop_api/setup.php` - Database setup
- `petshop_api/get_products.php` - Fetch products
- `petshop_api/add_product.php` - Add product (admin)
- `petshop_api/edit_product.php` - Edit product (admin)
- `petshop_api/delete_product.php` - Delete product (admin)

### Modified Files:
- `src/main.tsx` - Added UserProvider
- `src/App.tsx` - Added /admin route
- `src/components/Navbar.tsx` - Show admin link
- `src/components/ProductCard.tsx` - Add edit/delete buttons
- `src/Products.tsx` - Fetch from backend, add product form
- `src/Login.tsx` - Use UserContext
- `src/Profile.tsx` - Show user role
- `petshop_api/register.php` - Add role parameter
- `petshop_api/login.php` - Return role info
- `petshop_api/check_auth.php` - Include role in response

## 🐛 Troubleshooting

**Products not showing?**
- Ensure setup.php was run successfully
- Check browser console for errors
- Verify database connection

**Admin link not visible?**
- Logout and login again
- Check if user role is "admin" in database

**Can't add/edit/delete products?**
- Make sure you're logged in as admin
- Check browser console for error messages
- Verify CORS headers are correct

## 📖 Full Documentation

For detailed documentation, see: [ADMIN_SETUP_GUIDE.md](./ADMIN_SETUP_GUIDE.md)

---

**Enjoy your Pet Shop Admin System! 🐾**

