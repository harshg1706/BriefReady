import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

let dbConnected = false;

export function isDbConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

export async function connectDatabase() {
  if (!env.mongodbUri || !env.mongodbUri.trim()) {
    logger.warn('MONGODB_URI not set; running without cloud DB (client LocalStorage fallback active)');
    dbConnected = false;
    return false;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 4000,
    });
    dbConnected = true;
    logger.info('Connected to MongoDB');

    mongoose.connection.on('disconnected', () => {
      dbConnected = false;
      logger.warn('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      dbConnected = true;
      logger.info('MongoDB reconnected');
    });

    return true;
  } catch (err) {
    dbConnected = false;
    logger.warn('MongoDB connection unavailable; server running in stateless AI mode with LocalStorage fallback', {
      reason: err.message,
    });
    return false;
  }
}
