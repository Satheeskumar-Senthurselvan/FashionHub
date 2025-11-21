# Database Scripts

## Available Scripts

### 1. Create Admin User
```bash
cd apps/api
npm run create-admin
```

This script creates an admin user with the following default credentials:
- Email: `admin@example.com`
- Password: `admin123`

You can modify the script to change these credentials.

### 2. Seed Sample Data
```bash
cd apps/api
npm run seed
```

This script populates your database with sample data including:

#### Categories (4)
- Men's Clothing
- Women's Clothing
- Accessories
- Shoes

#### Products (10)
- **Featured Products**: 5 items
  - Classic White T-Shirt
  - Denim Jacket
  - Summer Dress
  - Leather Boots
  - Silk Scarf
  - Wool Coat

- **Best Sellers**: 5 items
  - Classic White T-Shirt
  - Denim Jacket
  - Slim Fit Jeans
  - Hooded Sweatshirt
  - Sneakers

- **New Arrivals**: 4 items
  - Summer Dress
  - Leather Boots
  - Silk Scarf
  - Cargo Pants

All products include:
- Images (using `/images/1.jpg` through `/images/4.jpg`)
- Variants (sizes and colors)
- Stock levels
- Prices and descriptions
- Tags for search

#### Blog Posts (5)
1. 10 Fashion Trends for 2024
2. How to Build a Capsule Wardrobe
3. Sustainable Fashion: A Complete Guide
4. Seasonal Style: Dressing for Every Weather
5. Accessorizing Like a Pro

All blog posts include:
- Full content
- Excerpts
- Featured images
- Categories and tags
- Published status

## Important Notes

⚠️ **Warning**: The seed script will **DELETE** all existing categories, products, and blog posts before inserting new data. Make sure you want to do this before running it!

To keep existing data, comment out the delete lines in `seedData.js`:
```javascript
// await Category.deleteMany({})
// await Product.deleteMany({})
// await Blog.deleteMany({})
```

## Customizing Sample Data

You can modify the sample data by editing `apps/api/scripts/seedData.js`:
- Add more products
- Change prices and descriptions
- Add more categories
- Create additional blog posts

## Troubleshooting

If you encounter errors:
1. Make sure MongoDB is running
2. Check your `.env` file has the correct `MONGODB_URI`
3. Ensure all required fields are provided in the seed data
4. Check that image paths match files in `apps/web/public/images/`
