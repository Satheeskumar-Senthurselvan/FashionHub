# Activity Access Control Documentation

## Overview

This document explains how activity tracking and access control works for different user roles.

## Access Control Rules

### Super Admin Access
**Super Admin can view ALL activities from:**
- ✅ Super Admins (themselves and other super admins)
- ✅ Admins
- ✅ Staff
- ✅ Customers

**Why:** Super admins need complete visibility for security auditing, compliance, and system monitoring.

### Regular Admin Access
**Regular Admin can view activities from:**
- ✅ Admins (themselves and other admins)
- ✅ Staff
- ✅ Customers

**Cannot view:**
- ❌ Super Admin activities (hidden for security)

**Why:** Super admin activities are sensitive and should only be visible to super admins themselves.

## Implementation Details

### Backend API (`apps/api/routes/activities.js`)

#### `/activities` Endpoint
- **Super Admin:** No user filter applied → Returns ALL activities
- **Regular Admin:** Filters out super admin user IDs → Returns admin, staff, and customer activities

#### `/activities/recent` Endpoint
- **Super Admin:** No user filter applied → Returns ALL recent activities
- **Regular Admin:** Filters out super admin user IDs → Returns recent admin, staff, and customer activities

#### `/activities/stats` Endpoint
- **Super Admin:** No user filter applied → Statistics include ALL activities
- **Regular Admin:** Filters out super admin user IDs → Statistics include admin, staff, and customer activities

### Frontend Filtering

#### Activity Monitor Page (`apps/admin/app/activity-monitor/page.tsx`)
- Super Admin: Can filter by any role including "customer"
- Regular Admin: Can filter by admin, staff, and customer (super admin filter hidden)

#### Analytics Page (`apps/admin/app/analytics/page.tsx`)
- Super Admin: Sees all activities including customer activities
- Regular Admin: Sees activities excluding super admin activities
- Additional client-side filtering as a safety measure

## Customer Activities Logged

Customer activities are logged when customers:
1. **Login/Logout** - Authentication activities
2. **Create Orders** - Order creation activities
3. **Update Profile** - User profile updates
4. **Create Reviews** - Product review activities
5. **Password Reset** - Security-related activities

All these activities are visible to:
- ✅ Super Admins (full access)
- ✅ Regular Admins (for monitoring and support)

## Testing

To verify super admin can see customer activities:

1. **As Super Admin:**
   - Navigate to Activity Monitor
   - Filter by "Customer" role
   - Should see all customer activities

2. **As Regular Admin:**
   - Navigate to Activity Monitor
   - Filter by "Customer" role
   - Should see customer activities (but not super admin activities)

3. **Check Analytics Page:**
   - Super Admin should see customer activities in "Recent Activity"
   - Regular Admin should see customer activities (but not super admin activities)

## Security Considerations

1. **Defense in Depth:** Both backend and frontend filter activities
2. **Role-Based Access:** Access control enforced at API level
3. **Audit Trail:** All access attempts are logged
4. **Privacy:** Customer activities visible to admins for support purposes
5. **Super Admin Privacy:** Super admin activities hidden from regular admins

## Code Examples

### Backend Query Logic
```javascript
if (req.user.role === 'super_admin') {
  // Super admin can view ALL activities
  // No user filter - returns everything
} else {
  // Regular admin - exclude super admin activities
  query.user = { $nin: superAdminIds };
}
```

### Frontend Filtering
```javascript
// Additional safety check
const filteredActivities = isSuperAdmin() 
  ? activitiesData 
  : activitiesData.filter(activity => activity.user?.role !== 'super_admin')
```

## Summary

✅ **Super Admin** = Full access to ALL activities (super admin, admin, staff, customer)
✅ **Regular Admin** = Access to admin, staff, and customer activities (super admin excluded)

This ensures proper security while maintaining necessary visibility for system monitoring and customer support.

