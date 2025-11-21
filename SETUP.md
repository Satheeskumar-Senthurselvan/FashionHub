# Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   # Frontend
   npm install
   
   # Backend
   cd server
   npm install
   cd ..
   ```

2. **Configure Environment Variables**

   Create `server/.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/clothing-shop
   JWT_SECRET=your-super-secret-jwt-key-change-this
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

   Create `.env.local` in root:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```

3. **Start MongoDB**
   - Local: Make sure MongoDB is running
   - Atlas: Update `MONGODB_URI` in `server/.env`

4. **Run Development Servers**

   Terminal 1 (Backend):
   ```bash
   cd server
   npm run dev
   ```

   Terminal 2 (Frontend):
   ```bash
   npm run dev
   ```

5. **Access the Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Creating Admin User

To create an admin user, you can either:

1. **Use MongoDB directly:**
   ```javascript
   // In MongoDB shell or Compass
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { role: "admin" } }
   )
   ```

2. **Or register a user and update via API:**
   - Register normally
   - Update role to 'admin' in database

## Default Features

- ✅ User authentication (Register/Login)
- ✅ Product browsing with filters
- ✅ Shopping cart
- ✅ Checkout process
- ✅ User account management
- ✅ Admin panel
- ✅ Blog system
- ✅ Dark/Light mode
- ✅ Responsive design
- ✅ Animations with Framer Motion

## Notes

- Placeholder images: Add your own images or use a service like Cloudinary
- Payment: Currently simulated (Stripe/PayPal/COD options)
- Email: Configure in `server/.env` for newsletter functionality
- Cloudinary: Set up for image uploads in admin panel

## Production Deployment

### Frontend (Vercel)
1. Push to GitHub
2. Import in Vercel
3. Add environment variable: `NEXT_PUBLIC_API_URL`
4. Deploy

### Backend (Render/Railway)
1. Connect GitHub repo
2. Set environment variables
3. Use MongoDB Atlas for database
4. Deploy

