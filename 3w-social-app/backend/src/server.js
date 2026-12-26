require('dotenv').config();
const app = require('./app');
const { validateEnv } = require('./config/env');
const { connectDatabase, disconnectDatabase } = require('./config/database');

validateEnv();
const port = process.env.PORT || 5000;
let server;
let memoryServer;

async function start() {
  let mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    if (process.env.NODE_ENV === 'production') throw new Error('MONGODB_URI is required in production');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri();
    console.log('Using an in-memory MongoDB for local development');
  }
  await connectDatabase(mongoUri);
  server = app.listen(port, () => console.log(`API listening on port ${port}`));
}

start().catch((error) => { console.error('Failed to start server:', error.message); process.exit(1); });

async function shutdown(signal) {
  console.log(`${signal} received; shutting down`);
  if (server) server.close(async () => {
    await disconnectDatabase();
    if (memoryServer) await memoryServer.stop();
    process.exit(0);
  });
  else process.exit(0);
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
