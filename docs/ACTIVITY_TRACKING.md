# Activity Tracking & Monitoring System

## Overview

The Activity Tracking System allows **Super Admins** to monitor and track all user activities across the platform in real-time. This includes tracking actions performed by:
- **Super Admins** (themselves)
- **Admins**
- **Staff**
- **Customers**

## Features

### ✅ Real-Time Monitoring
- Auto-refresh every 10 seconds (configurable)
- Live activity feed with timestamps
- Real-time statistics dashboard

### ✅ Comprehensive Tracking
The system tracks the following activities:

#### Authentication Activities
- `login` - Successful login attempts
- `login.failed` - Failed login attempts (with reason)
- `logout` - User logout
- `password.reset.requested` - Password reset requests
- `password.reset.completed` - Password reset completions

#### User Management Activities
- `user.created` - New user registration
- `user.updated` - User profile updates
- `user.deleted` - User account deletion
- `user.role_changed` - Role changes (Super Admin only)

#### Product Management Activities
- `product.created` - New product creation
- `product.updated` - Product updates
- `product.deleted` - Product deletion

#### Order Management Activities
- `order.created` - New order placement
- `order.updated` - Order updates
- `order.status_changed` - Order status changes
- `order.cancelled` - Order cancellations

#### Content Management Activities
- `category.created/updated/deleted` - Category management
- `blog.created/updated/deleted` - Blog post management
- `review.created/updated/deleted/approved/rejected` - Review management
- `content.updated` - Content updates
- `settings.updated` - Settings changes

### ✅ Advanced Filtering
- Filter by user role (Super Admin, Admin, Staff, Customer)
- Filter by action type
- Filter by entity type (user, product, order, etc.)
- Filter by date range (24h, 7d, 30d, all time)

### ✅ Security Features
- IP address tracking
- User agent tracking
- Failed login attempt monitoring
- Role change audit trail

### ✅ Export Capabilities
- Export activity logs to CSV
- Includes all metadata (time, user, role, action, IP, etc.)

## Access Control

### Super Admin Access
- **Full Access**: Can view ALL activities including:
  - Their own activities
  - Other super admin activities
  - Admin activities
  - Staff activities
  - Customer activities

### Admin Access
- **Limited Access**: Can view activities EXCEPT:
  - Super admin activities (hidden for security)
  - Can view their own activities
  - Can view staff and customer activities

### Staff & Customer Access
- **No Access**: Cannot access the Activity Monitor page

## How to Use

### 1. Access Activity Monitor

1. Log in as **Super Admin**
2. Navigate to **Activity Monitor** in the sidebar (only visible to Super Admin)
3. The page will automatically load recent activities

### 2. Real-Time Monitoring

- **Auto-Refresh**: Toggle the "Auto-refresh ON/OFF" button
- When enabled, the page refreshes every 10 seconds
- A green indicator shows when auto-refresh is active

### 3. Filter Activities

Use the filter panel to narrow down activities:

- **Role Filter**: Select specific user roles
- **Action Filter**: Filter by action type (login, product.created, etc.)
- **Entity Filter**: Filter by entity type (user, product, order)
- **Date Range**: Select time period (24h, 7d, 30d, all time)

### 4. View Activity Details

Each activity shows:
- **Timestamp**: Relative time (e.g., "5m ago") and exact date/time
- **User**: Name and email of the user who performed the action
- **Role**: User's role badge (color-coded)
- **Action**: The action type with icon
- **Description**: Human-readable description
- **IP Address**: IP address of the user
- **User Agent**: Browser/device information

### 5. Export Activity Logs

1. Click the **Export** button
2. A CSV file will be downloaded with all filtered activities
3. File name includes timestamp: `activity-log-YYYY-MM-DDTHH-MM-SS.csv`

## Statistics Dashboard

The Activity Monitor includes a statistics dashboard showing:

- **Total Activities**: Count of all activities in the current view
- **Super Admin Activities**: Count of super admin actions
- **Admin Activities**: Count of admin actions
- **Staff Activities**: Count of staff actions

## Technical Implementation

### Backend (API)

#### Activity Model (`apps/api/models/Activity.js`)
```javascript
{
  user: ObjectId,        // User who performed the action
  action: String,       // Action type (e.g., 'product.created')
  entityType: String,    // Entity type (e.g., 'product')
  entityId: String,      // Entity ID (optional)
  description: String,   // Human-readable description
  metadata: Object,      // Additional metadata
  ipAddress: String,     // Client IP address
  userAgent: String,     // User agent string
  createdAt: Date        // Timestamp
}
```

#### Activity Logger (`apps/api/utils/activityLogger.js`)
- `logActivity()` - Logs an activity to the database
- `getClientIp()` - Extracts client IP from request
- `getUserAgent()` - Extracts user agent from request

#### Activity Routes (`apps/api/routes/activities.js`)
- `GET /activities` - Get all activities (with filters)
- `GET /activities/recent` - Get recent activities (last 24h)
- `GET /activities/stats` - Get activity statistics

### Frontend (Admin Dashboard)

#### Activity Monitor Page (`apps/admin/app/activity-monitor/page.tsx`)
- Real-time activity feed
- Advanced filtering
- Statistics dashboard
- Export functionality
- Auto-refresh capability

## Security Considerations

### ✅ Privacy Protection
- Regular admins cannot see super admin activities
- IP addresses and user agents are logged for security auditing
- Failed login attempts are tracked separately

### ✅ Performance
- Activities are indexed for fast queries
- Pagination is implemented (100 activities per page)
- Auto-refresh uses efficient polling (10-second intervals)

### ✅ Data Retention
- Activities are stored indefinitely (consider implementing retention policies for production)
- Export functionality allows for external archiving

## Best Practices

### For Super Admins

1. **Regular Monitoring**: Check the Activity Monitor regularly to:
   - Identify suspicious activities
   - Monitor failed login attempts
   - Track role changes
   - Audit administrative actions

2. **Export Logs**: Regularly export activity logs for:
   - Compliance requirements
   - Security audits
   - Historical records

3. **Filter Usage**: Use filters to:
   - Focus on specific user roles
   - Track specific action types
   - Investigate time-based incidents

### For Developers

1. **Adding New Activities**: When adding new features, ensure activities are logged:
   ```javascript
   const { logActivity, getClientIp, getUserAgent } = require('../utils/activityLogger');
   
   await logActivity({
     userId: req.user._id,
     action: 'your.action.type',
     entityType: 'your-entity',
     entityId: entity._id.toString(),
     description: 'Human-readable description',
     metadata: { /* additional data */ },
     ipAddress: getClientIp(req),
     userAgent: getUserAgent(req),
   });
   ```

2. **Activity Types**: Add new action types to the Activity model enum:
   ```javascript
   // In apps/api/models/Activity.js
   enum: [
     // ... existing actions
     'your.new.action',
   ]
   ```

## Real-World Use Cases

### ✅ Security Monitoring
- Track failed login attempts
- Monitor role changes
- Identify suspicious IP addresses
- Audit administrative actions

### ✅ Compliance & Auditing
- Maintain audit trails
- Track data modifications
- Monitor user access
- Export logs for compliance

### ✅ Performance Analysis
- Identify most active users
- Track system usage patterns
- Monitor feature adoption
- Analyze user behavior

### ✅ Troubleshooting
- Track down issues by user actions
- Identify problematic operations
- Monitor system changes
- Debug user-reported issues

## Is This Suitable for Real-Time?

**Yes!** This implementation is suitable for real-time monitoring because:

1. **Efficient Polling**: 10-second intervals provide near real-time updates without overwhelming the server
2. **Indexed Queries**: Database indexes ensure fast query performance
3. **Pagination**: Limits data transfer and improves performance
4. **Scalable**: Can handle high activity volumes with proper indexing
5. **Non-Blocking**: Activity logging doesn't block main operations

### Future Enhancements (Optional)

For even better real-time performance, consider:

1. **WebSocket Integration**: Replace polling with WebSocket for instant updates
2. **Server-Sent Events (SSE)**: Push updates to clients in real-time
3. **Redis Caching**: Cache recent activities for faster access
4. **Activity Aggregation**: Pre-aggregate statistics for faster dashboard loading

## Conclusion

The Activity Tracking System provides comprehensive monitoring capabilities for Super Admins to track all user activities across the platform. It's suitable for real-time monitoring and provides essential security, compliance, and auditing features needed in a production environment.

