# Migration Guide - Monorepo Restructure

## ✅ Completed Migration

The project has been successfully restructured into a monorepo with the following structure:

```
clothing-shop/
├── apps/
│   ├── web/          → Customer-facing website (Next.js)
│   ├── admin/        → Admin Dashboard (Next.js)
│   └── api/          → Backend API (Node.js/Express)
├── packages/
│   ├── ui/           → Shared UI components
│   ├── utils/        → Shared utilities (API, stores)
│   └── types/        → Shared TypeScript types
```

## 🔄 Import Changes

### Before
```typescript
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { useCartStore } from '@/store/cartStore'
import api from '@/lib/api'
```

### After
```typescript
import { LoadingSpinner } from '@clothing-shop/ui'
import { useCartStore } from '@clothing-shop/utils'
import { api } from '@clothing-shop/utils'
```

## 📦 Package Imports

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

## 🚀 Next Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Update environment variables**
   - Move `.env.local` to `apps/web/.env.local`
   - Move `server/.env` to `apps/api/.env`
   - Create `apps/admin/.env.local` if needed

3. **Test the applications**
   ```bash
   npm run dev:all
   ```

## ⚠️ Important Notes

- All shared components are now in `packages/ui`
- All shared utilities are in `packages/utils`
- All shared types are in `packages/types`
- Each app has its own `package.json` and configuration
- The root `package.json` manages the workspace

## 🔧 Troubleshooting

If you encounter import errors:
1. Make sure all dependencies are installed: `npm install`
2. Check that imports use the new package names
3. Verify `tsconfig.json` paths are correct
4. Restart your development server

