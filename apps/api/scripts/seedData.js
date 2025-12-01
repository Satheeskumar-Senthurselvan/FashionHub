const mongoose = require('mongoose')
const dotenv = require('dotenv')
const path = require('path')

dotenv.config({ path: path.join(__dirname, '../.env') })

const User = require('../models/User')
const Product = require('../models/Product')
const Category = require('../models/Category')
const Blog = require('../models/Blog')
const bcrypt = require('bcryptjs')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop'

const categories = [
  {
    name: 'Men\'s Clothing',
    slug: 'mens-clothing',
    description: 'Stylish and comfortable men\'s apparel',
    featured: true,
    order: 1,
  },
  {
    name: 'Women\'s Clothing',
    slug: 'womens-clothing',
    description: 'Trendy and elegant women\'s fashion',
    featured: true,
    order: 2,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Complete your look with our accessories',
    featured: true,
    order: 3,
  },
  {
    name: 'Shoes',
    slug: 'shoes',
    description: 'Comfortable and stylish footwear',
    featured: false,
    order: 4,
  },
]

const products = [
  {
    name: 'Classic White T-Shirt',
    slug: 'classic-white-tshirt',
    description: 'A timeless classic white t-shirt made from premium cotton. Perfect for everyday wear and layering.',
    shortDescription: 'Premium cotton white t-shirt',
    price: 29.99,
    compareAtPrice: 39.99,
    category: null, // Will be set after categories are created
    images: [
      { url: '/images/1.jpg', alt: 'Classic White T-Shirt' },
      { url: '/images/2.jpg', alt: 'Classic White T-Shirt Back' },
    ],
    variants: [
      { size: 'S', color: 'White', stock: 50 },
      { size: 'M', color: 'White', stock: 75 },
      { size: 'L', color: 'White', stock: 60 },
      { size: 'XL', color: 'White', stock: 40 },
    ],
    tags: ['casual', 'basic', 'cotton', 'white'],
    featured: true,
    bestSeller: true,
    newArrival: false,
    status: 'active',
  },
  {
    name: 'Denim Jacket',
    slug: 'denim-jacket',
    description: 'A stylish denim jacket that never goes out of style. Perfect for layering in any season.',
    shortDescription: 'Classic denim jacket',
    price: 79.99,
    compareAtPrice: 99.99,
    category: null,
    images: [
      { url: '/images/2.jpg', alt: 'Denim Jacket' },
      { url: '/images/3.jpg', alt: 'Denim Jacket Detail' },
    ],
    variants: [
      { size: 'S', color: 'Blue', stock: 30 },
      { size: 'M', color: 'Blue', stock: 45 },
      { size: 'L', color: 'Blue', stock: 35 },
      { size: 'XL', color: 'Blue', stock: 25 },
    ],
    tags: ['jacket', 'denim', 'casual', 'outerwear'],
    featured: true,
    bestSeller: true,
    newArrival: false,
    status: 'active',
  },
  {
    name: 'Summer Dress',
    slug: 'summer-dress',
    description: 'A beautiful flowy summer dress perfect for warm weather. Made from breathable fabric.',
    shortDescription: 'Flowy summer dress',
    price: 59.99,
    compareAtPrice: 79.99,
    category: null,
    images: [
      { url: '/images/3.jpg', alt: 'Summer Dress' },
      { url: '/images/4.jpg', alt: 'Summer Dress Detail' },
    ],
    variants: [
      { size: 'S', color: 'Floral', stock: 20 },
      { size: 'M', color: 'Floral', stock: 35 },
      { size: 'L', color: 'Floral', stock: 25 },
      { size: 'XL', color: 'Floral', stock: 15 },
    ],
    tags: ['dress', 'summer', 'floral', 'casual'],
    featured: true,
    bestSeller: false,
    newArrival: true,
    status: 'active',
  },
  {
    name: 'Slim Fit Jeans',
    slug: 'slim-fit-jeans',
    description: 'Comfortable slim fit jeans with stretch. Perfect fit for everyday wear.',
    shortDescription: 'Slim fit stretch jeans',
    price: 69.99,
    compareAtPrice: 89.99,
    category: null,
    images: [
      { url: '/images/4.jpg', alt: 'Slim Fit Jeans' },
      { url: '/images/1.jpg', alt: 'Slim Fit Jeans Detail' },
    ],
    variants: [
      { size: '28', color: 'Dark Blue', stock: 40 },
      { size: '30', color: 'Dark Blue', stock: 50 },
      { size: '32', color: 'Dark Blue', stock: 45 },
      { size: '34', color: 'Dark Blue', stock: 35 },
    ],
    tags: ['jeans', 'pants', 'slim-fit', 'denim'],
    featured: false,
    bestSeller: true,
    newArrival: false,
    status: 'active',
  },
  {
    name: 'Leather Boots',
    slug: 'leather-boots',
    description: 'Premium leather boots with comfortable sole. Perfect for all seasons.',
    shortDescription: 'Premium leather boots',
    price: 129.99,
    compareAtPrice: 159.99,
    category: null,
    images: [
      { url: '/images/1.jpg', alt: 'Leather Boots' },
      { url: '/images/2.jpg', alt: 'Leather Boots Side' },
    ],
    variants: [
      { size: '7', color: 'Brown', stock: 25 },
      { size: '8', color: 'Brown', stock: 30 },
      { size: '9', color: 'Brown', stock: 28 },
      { size: '10', color: 'Brown', stock: 20 },
    ],
    tags: ['shoes', 'boots', 'leather', 'footwear'],
    featured: true,
    bestSeller: false,
    newArrival: true,
    status: 'active',
  },
  {
    name: 'Hooded Sweatshirt',
    slug: 'hooded-sweatshirt',
    description: 'Cozy hooded sweatshirt perfect for casual wear. Made from soft cotton blend.',
    shortDescription: 'Cozy hooded sweatshirt',
    price: 49.99,
    compareAtPrice: 69.99,
    category: null,
    images: [
      { url: '/images/2.jpg', alt: 'Hooded Sweatshirt' },
      { url: '/images/3.jpg', alt: 'Hooded Sweatshirt Back' },
    ],
    variants: [
      { size: 'S', color: 'Gray', stock: 35 },
      { size: 'M', color: 'Gray', stock: 50 },
      { size: 'L', color: 'Gray', stock: 45 },
      { size: 'XL', color: 'Gray', stock: 30 },
    ],
    tags: ['sweatshirt', 'hoodie', 'casual', 'warm'],
    featured: false,
    bestSeller: true,
    newArrival: false,
    status: 'active',
  },
  {
    name: 'Silk Scarf',
    slug: 'silk-scarf',
    description: 'Elegant silk scarf that adds a touch of sophistication to any outfit.',
    shortDescription: 'Elegant silk scarf',
    price: 39.99,
    compareAtPrice: 59.99,
    category: null,
    images: [
      { url: '/images/3.jpg', alt: 'Silk Scarf' },
      { url: '/images/4.jpg', alt: 'Silk Scarf Pattern' },
    ],
    variants: [
      { size: 'One Size', color: 'Multicolor', stock: 60 },
    ],
    tags: ['scarf', 'accessory', 'silk', 'elegant'],
    featured: true,
    bestSeller: false,
    newArrival: true,
    status: 'active',
  },
  {
    name: 'Cargo Pants',
    slug: 'cargo-pants',
    description: 'Functional cargo pants with multiple pockets. Perfect for outdoor activities.',
    shortDescription: 'Functional cargo pants',
    price: 64.99,
    compareAtPrice: 84.99,
    category: null,
    images: [
      { url: '/images/4.jpg', alt: 'Cargo Pants' },
      { url: '/images/1.jpg', alt: 'Cargo Pants Detail' },
    ],
    variants: [
      { size: '30', color: 'Khaki', stock: 30 },
      { size: '32', color: 'Khaki', stock: 40 },
      { size: '34', color: 'Khaki', stock: 35 },
      { size: '36', color: 'Khaki', stock: 25 },
    ],
    tags: ['pants', 'cargo', 'outdoor', 'functional'],
    featured: false,
    bestSeller: false,
    newArrival: true,
    status: 'active',
  },
  {
    name: 'Wool Coat',
    slug: 'wool-coat',
    description: 'Warm and stylish wool coat perfect for winter. Classic design that never goes out of style.',
    shortDescription: 'Warm wool coat',
    price: 199.99,
    compareAtPrice: 249.99,
    category: null,
    images: [
      { url: '/images/1.jpg', alt: 'Wool Coat' },
      { url: '/images/2.jpg', alt: 'Wool Coat Detail' },
    ],
    variants: [
      { size: 'S', color: 'Black', stock: 15 },
      { size: 'M', color: 'Black', stock: 20 },
      { size: 'L', color: 'Black', stock: 18 },
      { size: 'XL', color: 'Black', stock: 12 },
    ],
    tags: ['coat', 'winter', 'wool', 'outerwear'],
    featured: true,
    bestSeller: false,
    newArrival: false,
    status: 'active',
  },
  {
    name: 'Sneakers',
    slug: 'sneakers',
    description: 'Comfortable and stylish sneakers for everyday wear. Great for walking and casual activities.',
    shortDescription: 'Comfortable sneakers',
    price: 89.99,
    compareAtPrice: 119.99,
    category: null,
    images: [
      { url: '/images/2.jpg', alt: 'Sneakers' },
      { url: '/images/3.jpg', alt: 'Sneakers Side' },
    ],
    variants: [
      { size: '7', color: 'White', stock: 40 },
      { size: '8', color: 'White', stock: 50 },
      { size: '9', color: 'White', stock: 45 },
      { size: '10', color: 'White', stock: 35 },
    ],
    tags: ['shoes', 'sneakers', 'casual', 'comfortable'],
    featured: false,
    bestSeller: true,
    newArrival: false,
    status: 'active',
  },
]

const blogPosts = [
  {
    title: '10 Fashion Trends for 2024',
    slug: '10-fashion-trends-2024',
    content: `
      <h2>Introduction</h2>
      <p>As we step into 2024, the fashion world continues to evolve with exciting new trends. From sustainable fashion to bold colors, here are the top 10 trends you should know about.</p>
      
      <h2>1. Sustainable Fashion</h2>
      <p>Sustainability is no longer just a buzzword. More brands are focusing on eco-friendly materials and ethical production practices.</p>
      
      <h2>2. Bold Colors</h2>
      <p>This year, don't be afraid to go bold. Vibrant colors like electric blue, hot pink, and sunny yellow are making a statement.</p>
      
      <h2>3. Oversized Silhouettes</h2>
      <p>Comfort meets style with oversized blazers, coats, and accessories. The key is to balance proportions.</p>
      
      <h2>4. Vintage Revival</h2>
      <p>Nostalgia is in! Vintage pieces from the 90s and early 2000s are making a comeback.</p>
      
      <h2>5. Minimalist Accessories</h2>
      <p>Less is more when it comes to accessories. Simple, elegant pieces that complement your outfit.</p>
      
      <h2>Conclusion</h2>
      <p>Fashion is all about expressing yourself. Choose trends that resonate with your personal style and make you feel confident.</p>
    `,
    excerpt: 'Discover the top fashion trends that will dominate 2024. From sustainable fashion to bold colors, stay ahead of the curve.',
    featuredImage: '/images/1.jpg',
    category: 'Fashion',
    tags: ['fashion', 'trends', '2024', 'style'],
    status: 'published',
    author: {
      name: 'Fashion Editor',
      email: 'editor@thenorthweave.com',
    },
  },
  {
    title: 'How to Build a Capsule Wardrobe',
    slug: 'how-to-build-capsule-wardrobe',
    content: `
      <h2>What is a Capsule Wardrobe?</h2>
      <p>A capsule wardrobe is a collection of essential clothing items that don't go out of fashion and can be mixed and matched to create various outfits.</p>
      
      <h2>Benefits of a Capsule Wardrobe</h2>
      <ul>
        <li>Saves time getting dressed</li>
        <li>Saves money in the long run</li>
        <li>Reduces decision fatigue</li>
        <li>More sustainable</li>
      </ul>
      
      <h2>Essential Pieces</h2>
      <p>Start with these basics:</p>
      <ul>
        <li>White t-shirt</li>
        <li>Classic jeans</li>
        <li>Black blazer</li>
        <li>Little black dress</li>
        <li>Comfortable sneakers</li>
        <li>Leather boots</li>
      </ul>
      
      <h2>Building Your Capsule</h2>
      <p>Choose pieces in neutral colors that can be easily mixed and matched. Focus on quality over quantity.</p>
      
      <h2>Conclusion</h2>
      <p>A capsule wardrobe simplifies your life and helps you develop a personal style that's timeless and sustainable.</p>
    `,
    excerpt: 'Learn how to create a versatile capsule wardrobe with essential pieces that never go out of style.',
    featuredImage: '/images/2.jpg',
    category: 'Style Tips',
    tags: ['wardrobe', 'minimalism', 'style', 'tips'],
    status: 'published',
    author: {
      name: 'Style Expert',
      email: 'style@thenorthweave.com',
    },
  },
  {
    title: 'Sustainable Fashion: A Complete Guide',
    slug: 'sustainable-fashion-guide',
    content: `
      <h2>Why Sustainable Fashion Matters</h2>
      <p>The fashion industry is one of the largest polluters in the world. By choosing sustainable fashion, you're making a positive impact on the environment.</p>
      
      <h2>What Makes Fashion Sustainable?</h2>
      <ul>
        <li>Eco-friendly materials (organic cotton, hemp, bamboo)</li>
        <li>Ethical production practices</li>
        <li>Fair trade and fair wages</li>
        <li>Reduced water and energy consumption</li>
        <li>Minimal waste production</li>
      </ul>
      
      <h2>How to Shop Sustainably</h2>
      <ol>
        <li>Buy less, choose well</li>
        <li>Look for certifications (GOTS, Fair Trade)</li>
        <li>Support local and small brands</li>
        <li>Buy second-hand when possible</li>
        <li>Take care of your clothes</li>
      </ol>
      
      <h2>Brands to Support</h2>
      <p>Many brands are now focusing on sustainability. Research before you buy and support companies that align with your values.</p>
      
      <h2>Conclusion</h2>
      <p>Every small step towards sustainable fashion makes a difference. Start by being more conscious about your purchases.</p>
    `,
    excerpt: 'Everything you need to know about sustainable fashion and how to make more eco-friendly clothing choices.',
    featuredImage: '/images/3.jpg',
    category: 'Sustainability',
    tags: ['sustainability', 'eco-friendly', 'fashion', 'environment'],
    status: 'published',
    author: {
      name: 'Eco Fashion Advocate',
      email: 'eco@thenorthweave.com',
    },
  },
  {
    title: 'Seasonal Style: Dressing for Every Weather',
    slug: 'seasonal-style-guide',
    content: `
      <h2>Spring Style</h2>
      <p>Spring is all about light layers and pastel colors. Think light jackets, floral prints, and comfortable sneakers.</p>
      
      <h2>Summer Style</h2>
      <p>Stay cool and stylish with breathable fabrics, light colors, and sun protection. Dresses, shorts, and sandals are your best friends.</p>
      
      <h2>Fall Style</h2>
      <p>Embrace cozy layers with sweaters, jackets, and boots. Rich colors like burgundy, olive, and mustard are perfect for fall.</p>
      
      <h2>Winter Style</h2>
      <p>Stay warm without sacrificing style. Invest in a good coat, warm accessories, and quality boots.</p>
      
      <h2>Transitional Pieces</h2>
      <p>Some pieces work year-round. A good blazer, classic jeans, and versatile accessories can be styled for any season.</p>
      
      <h2>Conclusion</h2>
      <p>Dressing for the weather doesn't mean compromising on style. With the right pieces, you can look great in any season.</p>
    `,
    excerpt: 'Master the art of seasonal dressing with our complete guide to staying stylish in every weather condition.',
    featuredImage: '/images/4.jpg',
    category: 'Style Tips',
    tags: ['seasonal', 'style', 'weather', 'fashion'],
    status: 'published',
    author: {
      name: 'Fashion Editor',
      email: 'editor@thenorthweave.com',
    },
  },
  {
    title: 'Accessorizing Like a Pro',
    slug: 'accessorizing-like-pro',
    content: `
      <h2>The Power of Accessories</h2>
      <p>Accessories can transform any outfit from basic to extraordinary. They're the finishing touch that shows your personal style.</p>
      
      <h2>Essential Accessories</h2>
      <ul>
        <li><strong>Bags:</strong> A quality handbag or tote</li>
        <li><strong>Jewelry:</strong> Statement pieces and everyday basics</li>
        <li><strong>Scarves:</strong> Versatile and stylish</li>
        <li><strong>Belts:</strong> Define your waist and add structure</li>
        <li><strong>Hats:</strong> Functional and fashionable</li>
      </ul>
      
      <h2>Accessorizing Rules</h2>
      <ol>
        <li>Don't overdo it - choose 2-3 key pieces</li>
        <li>Balance proportions</li>
        <li>Mix textures and materials</li>
        <li>Let accessories complement, not compete</li>
        <li>Invest in quality pieces</li>
      </ol>
      
      <h2>Statement vs. Subtle</h2>
      <p>Know when to go bold and when to keep it simple. A statement necklace pairs well with a simple outfit, while subtle accessories work with busy patterns.</p>
      
      <h2>Conclusion</h2>
      <p>Accessories are your secret weapon for personalizing any outfit. Experiment and find what works for you.</p>
    `,
    excerpt: 'Learn the art of accessorizing and how to use accessories to elevate your style game.',
    featuredImage: '/images/1.jpg',
    category: 'Style Tips',
    tags: ['accessories', 'style', 'fashion', 'tips'],
    status: 'published',
    author: {
      name: 'Style Expert',
      email: 'style@thenorthweave.com',
    },
  },
]

async function seedData() {
  try {
    // Prevent running in production unless explicitly allowed
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_SEED !== 'true') {
      console.error('❌ Seed script is disabled in production for safety.')
      console.error('   To run in production, set ALLOW_SEED=true environment variable.')
      process.exit(1)
    }

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB')

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🗑️  Clearing existing data...')
    await Category.deleteMany({})
    await Product.deleteMany({})
    await Blog.deleteMany({})
    console.log('✅ Cleared existing data')

    // Create Categories
    console.log('📁 Creating categories...')
    const createdCategories = await Category.insertMany(categories)
    console.log(`✅ Created ${createdCategories.length} categories`)

    // Map category names to IDs
    const categoryMap = {}
    createdCategories.forEach(cat => {
      categoryMap[cat.name] = cat._id
    })

    // Assign categories to products
    products.forEach(product => {
      if (product.name.includes('T-Shirt') || product.name.includes('Sweatshirt') || product.name.includes('Jacket') || product.name.includes('Coat')) {
        product.category = categoryMap['Men\'s Clothing'] || categoryMap['Women\'s Clothing']
      } else if (product.name.includes('Dress') || product.name.includes('Scarf')) {
        product.category = categoryMap['Women\'s Clothing']
      } else if (product.name.includes('Boots') || product.name.includes('Sneakers')) {
        product.category = categoryMap['Shoes']
      } else if (product.name.includes('Scarf')) {
        product.category = categoryMap['Accessories']
      } else {
        // Default assignment
        const categoryNames = Object.keys(categoryMap)
        product.category = categoryMap[categoryNames[Math.floor(Math.random() * categoryNames.length)]]
      }
    })

    // Create Products
    console.log('👕 Creating products...')
    const createdProducts = await Product.insertMany(products)
    console.log(`✅ Created ${createdProducts.length} products`)

    // Create Blog Posts
    console.log('📝 Creating blog posts...')
    // Get or create a default admin user for blog author
    let adminUser = await User.findOne({ role: 'admin' })
    if (!adminUser) {
      // Create a default admin user for blog posts
      const hashedPassword = await bcrypt.hash('admin123', 10)
      adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@thenorthweave.com',
        password: hashedPassword,
        role: 'admin',
      })
    }
    
    const createdBlogs = await Blog.insertMany(blogPosts.map(post => ({
      ...post,
      author: adminUser._id,
      publishedAt: new Date(),
    })))
    console.log(`✅ Created ${createdBlogs.length} blog posts`)

    console.log('\n🎉 Sample data seeded successfully!')
    console.log(`\n📊 Summary:`)
    console.log(`   - Categories: ${createdCategories.length}`)
    console.log(`   - Products: ${createdProducts.length}`)
    console.log(`   - Blog Posts: ${createdBlogs.length}`)
    console.log(`\n✨ Your store is now ready with sample data!`)

    process.exit(0)
  } catch (error) {
    console.error('❌ Error seeding data:', error)
    process.exit(1)
  }
}

// Run the seed function
seedData()

