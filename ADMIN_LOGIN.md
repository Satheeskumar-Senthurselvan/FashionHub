# Admin Login Guide

## Quick Setup - Create Admin User

### Method 1: Using the Script (Recommended)

1. **Make sure your backend server is NOT running** (or MongoDB is accessible)

2. **Run the create admin script:**
   ```bash
   cd server
   npm run create-admin
   ```

3. **Or with custom credentials:**
   ```bash
   cd server
   node scripts/createAdmin.js admin@example.com yourpassword "Admin Name"
   ```

   Default credentials if not specified:
   - Email: `admin@example.com`
   - Password: `admin123`
   - Name: `Admin User`

### Method 2: Using MongoDB Directly

1. **Connect to MongoDB** (using MongoDB Compass, shell, or any client)

2. **Find your user** (if you already registered):
   ```javascript
   db.users.findOne({ email: "your-email@example.com" })
   ```

3. **Update user role to admin:**
   ```javascript
   db.users.updateOne(
     { email: "your-email@example.com" },
     { $set: { role: "admin" } }
   )
   ```

### Method 3: Register First, Then Promote

1. **Register a user** through the website:
   - Go to http://localhost:3000/register
   - Create an account with your email

2. **Get the user ID** from MongoDB:
   ```javascript
   db.users.findOne({ email: "your-email@example.com" }, { _id: 1 })
   ```

3. **Use the API to promote** (temporarily remove auth for first admin):
   ```bash
   curl -X PUT http://localhost:5000/api/users/USER_ID/promote-admin
   ```

   Or use the script:
   ```bash
   cd server
   node scripts/createAdmin.js your-email@example.com yourpassword
   ```

## Login as Admin

1. **Go to the login page:**
   - http://localhost:3000/login

2. **Enter your admin credentials:**
   - Email: `admin@example.com` (or your custom email)
   - Password: `admin123` (or your custom password)

3. **After login, you'll see:**
   - An "Admin" button in the header
   - Access to `/admin` dashboard

4. **Access Admin Dashboard:**
   - Click "Admin" button in header, or
   - Go directly to: http://localhost:3000/admin

## Admin Dashboard Features

Once logged in as admin, you can:

- ✅ View dashboard statistics (products, orders, users, revenue)
- ✅ Manage products (add, edit, delete)
- ✅ Manage categories
- ✅ View and update orders
- ✅ Manage users
- ✅ Manage content (banners, testimonials, etc.)
- ✅ Moderate reviews
- ✅ Manage blog posts

## Troubleshooting

### "Access denied. Admin only."
- Make sure your user has `role: "admin"` in the database
- Logout and login again to refresh your session
- Check the user role in MongoDB:
  ```javascript
  db.users.findOne({ email: "your-email@example.com" }, { role: 1 })
  ```

### Can't find admin user
- Check if user exists:
  ```javascript
  db.users.find({ role: "admin" })
  ```

### Script fails to connect
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `server/.env`
- Try connecting manually to verify MongoDB is accessible

## Security Note

⚠️ **Important**: After creating your first admin user, you should:
1. Remove or protect the `/promote-admin` endpoint
2. Change default admin password
3. Use strong passwords in production
4. Enable proper authentication on all admin routes

