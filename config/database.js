const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoMemoryServer = null;

const connectDB = async () => {
  try {
    if (process.env.NODE_ENV === 'test') {
      return;
    }

    if (mongoose.connection.readyState === 1) {
      return;
    }

    try {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('MongoDB connected');
      return;
    } catch (error) {
      console.warn('Local MongoDB connection failed:', error.message);
      if (process.env.NODE_ENV === 'production') {
        throw error;
      }
    }

    // Fallback to in-memory MongoDB for local development when the configured DB is unavailable.
    mongoMemoryServer = await MongoMemoryServer.create();
    const uri = mongoMemoryServer.getUri();

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to fallback in-memory MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  }
};

module.exports = connectDB;