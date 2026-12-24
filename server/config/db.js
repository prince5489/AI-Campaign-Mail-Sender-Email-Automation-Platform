import mongoose from 'mongoose';

let isConnected = false;
let mongoServer = null;

export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cold_email_db';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000,
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    if (process.env.NODE_ENV === 'production') throw new Error('Database connection failed');
    console.log(`ℹ️ MongoDB Notice: Standard daemon not reachable. Attempting resilient Standalone Mode (in-memory)...`);
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoServer.getUri();
      const conn = await mongoose.connect(inMemoryUri);
      isConnected = true;
      console.log(`✅ Standalone MongoDB Connected (In-Memory)`);
      return conn;
    } catch (memError) {
      isConnected = false;
      // Disable Mongoose query buffering so un-connected calls fail fast instead of hanging 10 seconds
      mongoose.set('bufferCommands', false);
      console.log(`❌ Failed to start in-memory MongoDB: ${memError.message}`);
      return null;
    }
  }
};

export const getIsConnected = () => isConnected;
