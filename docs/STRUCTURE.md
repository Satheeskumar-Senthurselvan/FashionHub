# Project Structure

## Monorepo Organization

```
clothing-shop/
│
├── apps/
│   ├── web/              → Customer-facing website (Next.js)
│   │   ├── app/          → Next.js app directory
│   │   ├── components/   → App-specific components
│   │   ├── lib/          → App-specific utilities
│   │   ├── public/       → Static assets
│   │   ├── package.json
│   │   ├── next.config.js
│   │   └── tsconfig.json
│   │
│   ├── admin/            → Admin Dashboard (Next.js)
│   │   ├── app/          → Admin pages
│   │   ├── package.json
│   │   ├── next.config.js
│   │   └── tsconfig.json
│   │
│   └── api/              → Backend API (Node.js/Express)
│       ├── models/       → MongoDB models
│       ├── routes/       → API routes
│       ├── middleware/   → Express middleware
│       ├── scripts/       → Utility scripts
│       ├── server.js      → Express server
│       └── package.json
│
├── packages/
│   ├── ui/               → Shared UI components
│   │   ├── src/
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── LoadingButton.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   ├── utils/            → Shared utilities
│   │   ├── src/
│   │   │   ├── api.ts           → Axios API client
│   │   │   ├── store/
│   │   │   │   ├── authStore.ts → Auth state management
│   │   │   │   └── cartStore.ts → Cart state management
│   │   │   └── index.ts
│   │   └── package.json
│   │
│   └── types/            → Shared TypeScript types
│       ├── src/
│       │   └── index.ts
│       └── package.json
│
├── .gitignore
├── package.json          → Workspace root
└── README.md
```

## Import Patterns

### UI Components
```typescript
import { LoadingSpinner, LoadingButton, ThemeProvider } from '@clothing-shop/ui'
```

### Utilities
```typescript
import { api, useAuthStore, useCartStore } from '@clothing-shop/utils'
```

### Types
```typescript
import { User, Product, Order } from '@clothing-shop/types'
```

### App-Specific Components
```typescript
import Header from '@/components/layout/Header'
import ProductGrid from '@/components/products/ProductGrid'
```

## Workspace Scripts

Run from root:
- `npm run dev` - Start customer website
- `npm run dev:web` - Start customer website
- `npm run dev:admin` - Start admin dashboard
- `npm run dev:api` - Start backend API
- `npm run dev:all` - Start API and web concurrently

## Ports

- Customer Website: http://localhost:3000
- Admin Dashboard: http://localhost:3001
- Backend API: http://localhost:5001

