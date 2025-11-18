// src/config/db.ts
import mongoose from 'mongoose';

const DB_URL = process.env.DATABASE_URL || 'mongodb://localhost:27017/mini_ledger_db';

export const connectDB = async () => {
  try {
    await mongoose.connect(DB_URL, {
      autoIndex: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    console.log('MongoDB connected via Mongoose');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};
