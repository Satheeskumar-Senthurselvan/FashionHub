# Server Scripts

## createAdmin.js

Creates or updates a user to have admin role.

### Usage

```bash
# Using npm script (default credentials)
npm run create-admin

# With custom email and password
node scripts/createAdmin.js email@example.com password123

# With custom email, password, and name
node scripts/createAdmin.js email@example.com password123 "Full Name"
```

### Default Values

- Email: `admin@example.com`
- Password: `admin123`
- Name: `Admin User`

### What it does

1. Connects to MongoDB
2. Checks if user with email exists
3. If exists: Updates role to 'admin' and password
4. If not exists: Creates new admin user
5. Prints success message with credentials

