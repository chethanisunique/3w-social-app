/** Entry point: connect to MongoDB, then start the HTTP server. */
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { createApp } from './app.js';

try {
  await mongoose.connect(env.mongoUri);
  createApp().listen(env.port, () => console.log(`API listening on port ${env.port}`));
} catch (error) {
  console.error('Failed to start the server:', error.message);
  process.exit(1);
}
