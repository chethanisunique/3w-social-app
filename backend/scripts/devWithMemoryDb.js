/**
 * Local development without installing MongoDB: starts a temporary in-memory
 * database, then the API. All data is lost when you stop it.
 */
import { randomBytes } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri('social');
process.env.JWT_SECRET ||= randomBytes(32).toString('hex');

await import('../src/server.js');
