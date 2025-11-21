# Modern Clothing Shop Website

A full-stack e-commerce clothing shop website built with Next.js, React, Express.js, and MongoDB.

## Features

- 🛍️ **Product Management**: Browse products with filtering, sorting, and search
- 🛒 **Shopping Cart**: Add to cart, update quantities, and checkout
- 👤 **User Authentication**: Register, login, and user profiles
- 🎨 **Admin Panel**: Full admin dashboard for managing products, orders, users, and content
- 📱 **Responsive Design**: Mobile-first design with Tailwind CSS
- 🌓 **Dark/Light Mode**: Theme switching with system preference support
- ✨ **Animations**: Smooth animations using Framer Motion
- 🎵 **Spotify Integration**: Embedded playlist support
- 📸 **Instagram Feed**: Social media integration
- 📝 **Blog System**: Content management for blog posts
- ⭐ **Reviews & Ratings**: Product reviews with moderation

## Tech Stack

### Frontend
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Framer Motion
- Zustand (State Management)
- React Hook Form
- React Hot Toast

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs

## Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd clothing-shop-website
```

2. Install frontend dependencies
```bash
npm install
```

3. Install backend dependencies
```bash
cd server
npm install
cd ..
```

4. Set up environment variables

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/clothing-shop
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
NODE_ENV=development
```

Create `.env.local` in root:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

5. Start the development servers

Terminal 1 (Backend):
```bash
cd server
npm run dev
```

Terminal 2 (Frontend):
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
clothing-shop-website/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Home page
│   ├── products/           # Products pages
│   ├── checkout/           # Checkout page
│   ├── login/              # Authentication pages
│   └── ...
├── components/             # React components
│   ├── layout/            # Header, Footer
│   ├── home/              # Home page components
│   ├── products/          # Product components
│   └── ...
├── server/                 # Backend API
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/       # Auth middleware
│   └── server.js         # Express server
├── store/                 # Zustand stores
├── lib/                   # Utilities
└── public/               # Static files
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get single product
- `GET /api/products/slug/:slug` - Get product by slug
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (Admin)

### Orders
- `GET /api/orders/my-orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get all orders (Admin)

### Admin
- `GET /api/admin/dashboard` - Get dashboard stats

## Admin Panel

Access the admin panel at `/admin` (requires admin role).

Features:
- Dashboard with statistics
- Product management
- Category management
- Order management
- User management
- Content management (banners, testimonials, etc.)
- Blog post management
- Review moderation

## Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Import project in Vercel
3. Set environment variables
4. Deploy

### Backend (Render/Railway)
1. Connect GitHub repository
2. Set environment variables
3. Deploy

### Database
- Use MongoDB Atlas for production
- Update `MONGODB_URI` in backend `.env`

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

