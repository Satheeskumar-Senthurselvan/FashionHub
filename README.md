# FashionHub - E-Commerce Platform

A full-stack e-commerce fashion website built with a modern monorepo structure.

**🌐 Official Deployment:** See `docs/OFFICIAL_DEPLOYMENT_FASHIONHUB.md` for complete deployment guide.

## 📁 Project Structure

```
clothing-shop/
│
├── apps/
│   ├── web/          → Customer-facing website (Next.js)
│   ├── admin/        → Admin Dashboard (Next.js)
│   └── api/          → Backend API (Node.js/Express)
│
├── packages/
│   ├── ui/           → Shared UI components (buttons, inputs, spinners)
│   ├── utils/        → Shared logic/helpers (API client, stores)
│   └── types/        → Shared TypeScript interfaces
│
├── .gitignore
├── package.json      → Workspace root
└── README.md
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Variables

Environment files have been created with default values. Update them as needed:

- `apps/api/.env` - Backend API configuration
- `apps/web/.env.local` - Customer website configuration
- `apps/admin/.env.local` - Admin dashboard configuration

**Important**: Update `MONGODB_URI` in `apps/api/.env` with your MongoDB connection string.

### 3. Start Development Servers

**Option 1: Run all together (Recommended)**
```bash
npm run dev:all
```

**Option 2: Run separately**
```bash
# Terminal 1 - Backend API
npm run dev:api

# Terminal 2 - Customer Website
npm run dev:web

# Terminal 3 - Admin Dashboard (optional)
npm run dev:admin
```

### 4. Access the Applications
- 🌐 **Customer Website**: http://localhost:3000
- 🔐 **Admin Dashboard**: http://localhost:3001
- 🔧 **Backend API**: http://localhost:5001

📖 **For detailed setup instructions, see [docs/QUICK_START.md](./docs/QUICK_START.md)**

## 📦 Workspace Scripts

### Root Level
- `npm run dev` - Start customer website
- `npm run dev:web` - Start customer website
- `npm run dev:admin` - Start admin dashboard
- `npm run dev:api` - Start backend API
- `npm run dev:all` - Start API and web concurrently
- `npm run build` - Build all apps
- `npm run lint` - Lint all packages

### Individual Apps
Each app has its own scripts in its `package.json`:
- `apps/web` - Customer-facing Next.js app
- `apps/admin` - Admin dashboard Next.js app
- `apps/api` - Express.js backend API

## 🏗️ Architecture

### Apps

#### `apps/web`
Customer-facing website with:
- Product browsing and search
- Shopping cart
- User authentication
- Checkout process
- User account management
- Blog

#### `apps/admin`
Admin dashboard for:
- Product management
- Order management
- User management
- Content management
- Analytics
- Settings

#### `apps/api`
Backend API providing:
- RESTful endpoints
- Authentication (JWT)
- Database models (MongoDB)
- Business logic

### Packages

#### `packages/ui`
Shared UI components:
- LoadingSpinner
- LoadingButton
- ThemeProvider

#### `packages/utils`
Shared utilities:
- API client (Axios)
- State management (Zustand stores)
- Helper functions

#### `packages/types`
Shared TypeScript types:
- User, Product, Order interfaces
- Common type definitions

## 🔧 Development

### Adding a new shared component
1. Add component to `packages/ui/src/`
2. Export from `packages/ui/src/index.ts`
3. Import in apps: `import { Component } from '@clothing-shop/ui'`

### Adding a new utility
1. Add utility to `packages/utils/src/`
2. Export from `packages/utils/src/index.ts`
3. Import in apps: `import { utility } from '@clothing-shop/utils'`

### Adding a new type
1. Add type to `packages/types/src/index.ts`
2. Import in apps: `import { Type } from '@clothing-shop/types'`

## 📝 Creating Admin User

To create an admin user:

```bash
cd apps/api
npm run create-admin
```

Or manually update in MongoDB:
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## 🚢 Deployment

### Frontend (Vercel)
1. Deploy `apps/web` and `apps/admin` separately
2. Set environment variables in Vercel dashboard
3. Update `NEXT_PUBLIC_API_URL` to production API URL

### Backend (Render/Railway)
1. Deploy `apps/api`
2. Set environment variables
3. Update MongoDB connection string

## 📚 Documentation

- [Setup Guide](./SETUP.md)
- [Admin Login](./ADMIN_LOGIN.md)
- [Admin Features](./ADMIN_FEATURES.md)
- [Loading & Error Handling](./LOADING_AND_ERROR_HANDLING.md)

## 🛠️ Tech Stack

### Frontend
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Framer Motion
- Zustand
- React Hook Form

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs

## 📄 License

MIT
