# Quick Start Guide

## 🚀 Running the Website

### Step 1: Install Dependencies

From the root directory, install all dependencies for the monorepo:

```bash
npm install
```

This will install dependencies for all apps (`web`, `admin`, `api`) and packages (`ui`, `utils`, `types`).

### Step 2: Set Up Environment Variables

#### Backend API (`apps/api/.env`)

Create `apps/api/.env` file:

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/clothing-shop
JWT_SECRET=your-super-secret-jwt-key-change-this-to-something-random
JWT_EXPIRE=7d
NODE_ENV=development
```

**For MongoDB Atlas**, use:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/clothing-shop
```

#### Customer Website (`apps/web/.env.local`)

Create `apps/web/.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

#### Admin Dashboard (`apps/admin/.env.local`)

Create `apps/admin/.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

### Step 3: Start MongoDB

Make sure MongoDB is running:

- **Local MongoDB**: Start your local MongoDB service
- **MongoDB Atlas**: No action needed, just use the connection string in `.env`

### Step 4: Run the Development Servers

#### Option 1: Run All Together (Recommended)

```bash
npm run dev:all
```

This starts both the API and web app concurrently.

#### Option 2: Run Separately (3 Terminals)

**Terminal 1 - Backend API:**
```bash
npm run dev:api
```

**Terminal 2 - Customer Website:**
```bash
npm run dev:web
```

**Terminal 3 - Admin Dashboard (Optional):**
```bash
npm run dev:admin
```

### Step 5: Access the Applications

Once the servers are running:

- 🌐 **Customer Website**: http://localhost:3000
- 🔐 **Admin Dashboard**: http://localhost:3001
- 🔧 **Backend API**: http://localhost:5001

## 👤 Creating an Admin User

After starting the API server, create an admin user:

```bash
cd apps/api
npm run create-admin
```

Or manually in MongoDB:
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## 📝 Available Commands

### From Root Directory:

- `npm run dev` - Start customer website only
- `npm run dev:web` - Start customer website
- `npm run dev:admin` - Start admin dashboard
- `npm run dev:api` - Start backend API
- `npm run dev:all` - Start API and web together
- `npm run build` - Build all apps for production
- `npm run lint` - Lint all packages

## 🐛 Troubleshooting

### Port Already in Use

If you get `EADDRINUSE` error:
- Change the port in `apps/api/.env` (PORT=5002)
- Update `NEXT_PUBLIC_API_URL` in frontend `.env.local` files

### MongoDB Connection Error

- Check if MongoDB is running (local)
- Verify connection string in `apps/api/.env`
- Check network/firewall settings (Atlas)

### Module Not Found Errors

- Run `npm install` from root directory
- Delete `node_modules` and reinstall if needed

### Import Errors

- Make sure you're using the correct package imports:
  - `@clothing-shop/ui` for UI components
  - `@clothing-shop/utils` for utilities
  - `@clothing-shop/types` for types

## ✅ Verification Checklist

- [ ] All dependencies installed (`npm install`)
- [ ] Environment variables configured
- [ ] MongoDB running and accessible
- [ ] API server running on port 5001
- [ ] Web app running on port 3000
- [ ] Can access http://localhost:3000

