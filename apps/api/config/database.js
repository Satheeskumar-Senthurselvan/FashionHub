/**
 * Database Configuration
 * Optimized for handling multiple concurrent users
 */

const mongoose = require('mongoose');

// Connection options for high concurrency
const connectionOptions = {
  // Connection pool settings
  maxPoolSize: 50, // Maximum number of connections in the pool (default: 100)
  minPoolSize: 5, // Minimum number of connections to maintain
  maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
  serverSelectionTimeoutMS: 5000, // How long to try selecting a server
  socketTimeoutMS: 45000, // How long to wait for a socket to be established
  connectTimeoutMS: 10000, // How long to wait for initial connection
  
  // Note: bufferMaxEntries and bufferCommands are mongoose-specific options
  // They should be set on mongoose connection, not in connection options
  
  // Retry settings
  retryWrites: true,
  retryReads: true,
  
  // Write concern
  w: 'majority', // Wait for majority of replicas
  journal: true, // Journal writes (replaces deprecated 'j' option)
  
  // Read preference
  readPreference: 'primaryPreferred', // Prefer primary, fallback to secondary
  
  // Compression
  compressors: ['zlib'], // Enable compression
  
  // Monitoring
  monitorCommands: process.env.NODE_ENV === 'development',
};

/**
 * Connect to MongoDB with optimized settings
 */
const connectDB = async () => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop';
    
    // Enable mongoose buffering - queue commands until connected
    // This prevents errors when routes are accessed before connection is established
    mongoose.set('bufferCommands', true);
    // Note: bufferMaxEntries is deprecated/removed in newer mongoose versions
    // Buffering is enabled by default when bufferCommands is true
    
    // Connection event handlers (set before connecting)
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected. Attempting to reconnect...');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected successfully');
    });
    
    // Connect to MongoDB with optimized connection options
    const conn = await mongoose.connect(MONGODB_URI, connectionOptions);
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed through app termination');
      process.exit(0);
    });
    
    return conn;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    
    // Don't exit in development - allow server to start but operations will fail
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

/**
 * Get connection statistics
 */
const getConnectionStats = () => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  
  return {
    state: states[state] || 'unknown',
    readyState: state,
    host: mongoose.connection.host,
    name: mongoose.connection.name,
    collections: Object.keys(mongoose.connection.collections).length,
  };
};

/**
 * Check if database is connected
 */
const isConnected = () => {
  return mongoose.connection.readyState === 1;
};

/**
 * Health check for database
 */
const healthCheck = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      // Ping the database
      await mongoose.connection.db.admin().ping();
      return {
        status: 'healthy',
        ...getConnectionStats(),
      };
    }
    return {
      status: 'unhealthy',
      ...getConnectionStats(),
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      ...getConnectionStats(),
    };
  }
};

module.exports = {
  connectDB,
  getConnectionStats,
  healthCheck,
  isConnected,
  connectionOptions,
};

