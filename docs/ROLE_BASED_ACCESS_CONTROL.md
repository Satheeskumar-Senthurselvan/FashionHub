# Role-Based Access Control (RBAC) Guide

## 📚 Table of Contents
1. [Overview](#overview)
2. [Role Hierarchy](#role-hierarchy)
3. [Implementation Details](#implementation-details)
4. [How to Use](#how-to-use)
5. [Real-World Scenarios](#real-world-scenarios)
6. [Best Practices](#best-practices)
7. [Troubleshooting](#troubleshooting)
8. [Security Considerations](#security-considerations)

---

## Overview

Role-Based Access Control (RBAC) is a security model that restricts access based on user roles. This system implements a hierarchical role structure where each role has specific permissions.

### Why RBAC?
- **Security**: Prevents unauthorized access to sensitive operations
- **Scalability**: Easy to add new roles or modify permissions
- **Maintainability**: Centralized permission management
- **Audit Trail**: Clear understanding of who can do what

---

## Role Hierarchy

Our system uses a **4-tier role hierarchy**:

```
super_admin (Highest)
    ↓
admin
    ↓
staff
    ↓
customer (Lowest)
```

### Role Definitions

#### 1. **super_admin** (Super Administrator)
- **Full system access**
- Can manage everything including other admins
- Can change user roles
- Can delete users
- Can access all admin and staff features
- **Use Case**: System owner, CTO, or highest-level administrator

#### 2. **admin** (Administrator)
- **Full business operations access**
- Can manage products, orders, categories
- Can manage users (except other admins)
- Cannot change user roles
- Cannot delete users
- **Use Case**: Store manager, operations manager

#### 3. **staff** (Staff Member)
- **Limited business operations access**
- Can manage products (create, update, delete)
- Can manage orders (view, update status)
- Can manage categories
- Cannot manage users
- Cannot access system settings
- **Use Case**: Store employees, content managers, customer service

#### 4. **customer** (Regular Customer)
- **Basic user access**
- Can view products
- Can place orders
- Can manage own account
- Cannot access admin features
- **Use Case**: Regular website visitors and buyers

---

## Implementation Details

### Backend (API) Implementation

#### 1. User Model (`apps/api/models/User.js`)

```javascript
role: {
  type: String,
  enum: ['customer', 'staff', 'admin', 'super_admin'],
  default: 'customer',
}
```

**Key Points:**
- Roles are stored as strings in the database
- Enum ensures only valid roles can be assigned
- Default role is `customer` for new users

#### 2. Authentication Middleware (`apps/api/middleware/auth.js`)

The middleware provides several functions:

##### `auth` - Basic Authentication
```javascript
// Checks if user is logged in
router.get('/profile', auth, async (req, res) => {
  // req.user is available here
});
```

##### `staff` - Staff or Higher
```javascript
// Allows: super_admin, admin, staff
router.get('/orders', auth, staff, async (req, res) => {
  // Only staff and above can access
});
```

##### `admin` - Admin or Higher
```javascript
// Allows: super_admin, admin
router.get('/users', auth, admin, async (req, res) => {
  // Only admins and super admins can access
});
```

##### `superAdmin` - Super Admin Only
```javascript
// Allows: super_admin only
router.delete('/users/:id', auth, superAdmin, async (req, res) => {
  // Only super admin can delete users
});
```

##### `authorize` - Custom Role Check
```javascript
// Allows specific roles
router.get('/reports', auth, authorize('admin', 'super_admin'), async (req, res) => {
  // Only admin and super_admin can access
});
```

#### 3. Helper Functions

```javascript
// Check if role has admin access
hasAdminAccess(role) // Returns true for 'super_admin' or 'admin'

// Check if role has staff access
hasStaffAccess(role) // Returns true for 'super_admin', 'admin', or 'staff'
```

### Frontend (Client) Implementation

#### 1. Auth Store (`packages/utils/src/store/authStore.ts`)

```typescript
// Check if user is authenticated
isAuthenticated() // Returns boolean

// Check if user has admin/staff access
isAdmin() // Returns true for super_admin, admin, or staff

// Check if user is super admin
isSuperAdmin() // Returns true only for super_admin

// Check if user has admin privileges
hasAdminAccess() // Returns true for super_admin or admin

// Check if user has staff privileges
hasStaffAccess() // Returns true for super_admin, admin, or staff
```

#### 2. Using in Components

```typescript
import { useAuthStore } from '@clothing-shop/utils'

function MyComponent() {
  const { isAuthenticated, isAdmin, hasAdminAccess, user } = useAuthStore()
  
  if (!isAuthenticated()) {
    return <div>Please login</div>
  }
  
  if (hasAdminAccess()) {
    return <AdminPanel />
  }
  
  return <CustomerView />
}
```

---

## How to Use

### Creating Users with Different Roles

#### 1. Create Super Admin
```bash
cd apps/api
npm run create-super-admin [email] [password] [name]

# Example:
npm run create-super-admin admin@company.com SecurePass123 "Super Admin"
```

#### 2. Create Admin
```bash
cd apps/api
npm run create-admin [email] [password] [name] [role]

# Example:
npm run create-admin manager@company.com ManagerPass123 "Store Manager" admin
```

#### 3. Create Staff
```bash
npm run create-admin staff@company.com StaffPass123 "Staff Member" staff
```

#### 4. Create Customer (Default)
Customers are created automatically when they register on the website.

### Protecting Routes

#### Backend Route Protection

```javascript
const express = require('express')
const { auth, admin, staff, superAdmin } = require('../middleware/auth')
const router = express.Router()

// Public route - no authentication needed
router.get('/products', async (req, res) => {
  // Anyone can access
})

// Protected route - requires login
router.get('/profile', auth, async (req, res) => {
  // Only logged-in users can access
  // req.user is available
})

// Staff route - requires staff or higher
router.get('/orders', auth, staff, async (req, res) => {
  // Only staff, admin, or super_admin can access
})

// Admin route - requires admin or higher
router.get('/users', auth, admin, async (req, res) => {
  // Only admin or super_admin can access
})

// Super admin route - requires super_admin only
router.delete('/users/:id', auth, superAdmin, async (req, res) => {
  // Only super_admin can access
})
```

#### Frontend Route Protection

```typescript
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@clothing-shop/utils'

export default function AdminPage() {
  const router = useRouter()
  const { isAuthenticated, isAdmin } = useAuthStore()

  useEffect(() => {
    // Redirect if not authenticated or not admin
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/login')
    }
  }, [router])

  // Show loading while checking
  if (!isAuthenticated() || !isAdmin()) {
    return <div>Loading...</div>
  }

  return <div>Admin Content</div>
}
```

### Conditional Rendering

```typescript
import { useAuthStore } from '@clothing-shop/utils'

function MyComponent() {
  const { user, hasAdminAccess, isSuperAdmin } = useAuthStore()

  return (
    <div>
      <h1>Welcome, {user?.name}</h1>
      
      {/* Show for all authenticated users */}
      {user && <ProfileSection />}
      
      {/* Show for staff and above */}
      {hasAdminAccess() && <StaffTools />}
      
      {/* Show only for super admin */}
      {isSuperAdmin() && <SuperAdminPanel />}
    </div>
  )
}
```

---

## Real-World Scenarios

### Scenario 1: E-commerce Store

**Roles:**
- **super_admin**: Store owner (you)
- **admin**: Store manager
- **staff**: Customer service, warehouse staff
- **customer**: Regular buyers

**Permissions:**
- **super_admin**: Can do everything, manage all users
- **admin**: Can manage products, orders, view reports, manage staff
- **staff**: Can update order status, manage products, view orders
- **customer**: Can browse, purchase, manage own account

### Scenario 2: Content Management

**Roles:**
- **super_admin**: Website owner
- **admin**: Content manager
- **staff**: Content creators, editors
- **customer**: Website visitors

**Permissions:**
- **super_admin**: Full control
- **admin**: Can approve content, manage users
- **staff**: Can create/edit content, but needs approval
- **customer**: Can view content only

### Scenario 3: Multi-tenant System

**Roles:**
- **super_admin**: Platform owner
- **admin**: Tenant owner
- **staff**: Tenant employees
- **customer**: End users

**Permissions:**
- **super_admin**: Manages entire platform
- **admin**: Manages their tenant only
- **staff**: Works within their tenant
- **customer**: Uses the service

---

## Best Practices

### 1. **Principle of Least Privilege**
Always give users the minimum permissions they need to do their job.

```javascript
// ❌ BAD: Giving too much access
router.get('/sensitive-data', auth, async (req, res) => {
  // Anyone logged in can access
})

// ✅ GOOD: Restricting access
router.get('/sensitive-data', auth, admin, async (req, res) => {
  // Only admins can access
})
```

### 2. **Always Verify on Both Sides**
- **Backend**: Always check permissions on the server (never trust the client)
- **Frontend**: Hide UI elements based on roles (better UX, but not security)

```typescript
// Frontend - Hide button (UX only, not security)
{hasAdminAccess() && <AdminButton />}

// Backend - Actually protect the route (REAL SECURITY)
router.post('/admin-action', auth, admin, async (req, res) => {
  // This is the real protection
})
```

### 3. **Use Middleware Chain Correctly**
Always put `auth` before role checks:

```javascript
// ✅ CORRECT: auth first, then role check
router.get('/admin', auth, admin, handler)

// ❌ WRONG: role check without auth
router.get('/admin', admin, handler) // Will fail!
```

### 4. **Log Access Attempts**
The system automatically logs unauthorized access attempts. Always check logs for security issues.

### 5. **Regular Role Audits**
Periodically review who has what roles:
```bash
# Check all admin users
db.users.find({ role: { $in: ['admin', 'super_admin'] } })
```

---

## Troubleshooting

### Problem: User can't access admin features

**Check:**
1. Is the user logged in? (`isAuthenticated()`)
2. Does the user have the correct role? (Check `user.role`)
3. Is the middleware applied correctly? (`auth, admin`)

**Solution:**
```javascript
// Add logging to debug
router.get('/admin', auth, (req, res, next) => {
  console.log('User role:', req.user.role)
  next()
}, admin, handler)
```

### Problem: Route allows unauthorized access

**Check:**
1. Is `auth` middleware applied?
2. Is role middleware applied?
3. Is the middleware order correct?

**Solution:**
```javascript
// Make sure both are applied
router.get('/protected', auth, admin, handler)
```

### Problem: Frontend shows admin button but backend rejects

**Cause:** Frontend check passed but backend check failed.

**Solution:**
- Frontend checks are for UX only
- Backend checks are the real security
- Always ensure backend has proper protection

---

## Security Considerations

### 1. **Never Trust Client-Side Checks**
Client-side role checks are for UX only. Always verify on the backend.

```typescript
// ❌ BAD: Only checking on frontend
if (user.role === 'admin') {
  deleteUser() // Anyone can modify this!
}

// ✅ GOOD: Backend verifies
// Frontend
if (user.role === 'admin') {
  api.delete('/users/123') // Backend will verify
}

// Backend
router.delete('/users/:id', auth, admin, handler) // Real check here
```

### 2. **Use HTTPS in Production**
Always use HTTPS to protect tokens in transit.

### 3. **Token Expiration**
Tokens expire after 7 days (configurable). Users need to re-login.

### 4. **Rate Limiting**
Authentication endpoints are rate-limited to prevent brute force attacks.

### 5. **Password Security**
- Passwords are hashed with bcrypt (10 rounds)
- Never store plain text passwords
- Use strong passwords (enforced by validation)

### 6. **Role Changes**
Only super_admin can change roles. This prevents privilege escalation.

```javascript
// Only super_admin can change roles
router.put('/users/:id/role', auth, superAdmin, async (req, res) => {
  // Safe to change role here
})
```

---

## Common Patterns

### Pattern 1: Owner or Admin Access
```javascript
router.get('/order/:id', auth, async (req, res) => {
  const order = await Order.findById(req.params.id)
  
  // Owner can access, or admin/staff
  const isOwner = order.user.toString() === req.user.id
  const hasAccess = isOwner || hasStaffAccess(req.user.role)
  
  if (!hasAccess) {
    return res.status(403).json({ error: 'Access denied' })
  }
  
  res.json(order)
})
```

### Pattern 2: Conditional Features
```javascript
router.put('/product/:id', auth, staff, async (req, res) => {
  // Staff can update, but only admin can change price
  if (req.body.price && !hasAdminAccess(req.user.role)) {
    return res.status(403).json({ 
      error: 'Only admins can change prices' 
    })
  }
  
  // Update product
})
```

### Pattern 3: Audit Logging
```javascript
router.delete('/product/:id', auth, admin, async (req, res) => {
  // Log who deleted what
  await logActivity({
    userId: req.user.id,
    action: 'product.deleted',
    entityId: req.params.id,
    description: `${req.user.name} deleted product ${req.params.id}`
  })
  
  // Delete product
})
```

---

## Quick Reference

### Role Comparison Table

| Feature | Customer | Staff | Admin | Super Admin |
|---------|----------|-------|-------|-------------|
| View Products | ✅ | ✅ | ✅ | ✅ |
| Place Orders | ✅ | ✅ | ✅ | ✅ |
| Manage Orders | ❌ | ✅ | ✅ | ✅ |
| Manage Products | ❌ | ✅ | ✅ | ✅ |
| Manage Categories | ❌ | ✅ | ✅ | ✅ |
| Manage Users | ❌ | ❌ | ✅* | ✅ |
| Change User Roles | ❌ | ❌ | ❌ | ✅ |
| Delete Users | ❌ | ❌ | ❌ | ✅ |
| System Settings | ❌ | ❌ | ✅ | ✅ |

*Admin can manage users but cannot modify other admins or change roles.

### Middleware Quick Reference

```javascript
// Basic authentication
auth              // Requires login

// Role-based
staff             // super_admin, admin, staff
admin             // super_admin, admin
superAdmin        // super_admin only
authorize(...)    // Custom roles
```

### Frontend Quick Reference

```typescript
// Auth store methods
isAuthenticated()  // Is user logged in?
isAdmin()          // Is user admin/staff/super_admin?
isSuperAdmin()     // Is user super_admin?
hasAdminAccess()   // Does user have admin privileges?
hasStaffAccess()   // Does user have staff privileges?
```

---

## Next Steps

1. **Review Current Roles**: Check who has what roles in your system
2. **Test Permissions**: Verify each role can only access what they should
3. **Document Custom Rules**: If you add custom permission logic, document it
4. **Monitor Logs**: Check for unauthorized access attempts
5. **Regular Audits**: Periodically review user roles

---

## Additional Resources

- [OWASP Access Control Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet.html)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)

---

## Support

If you encounter issues:
1. Check the troubleshooting section
2. Review the logs for error messages
3. Verify middleware is applied correctly
4. Test with different user roles

**Remember**: Security is a shared responsibility. Always verify permissions on the backend!

