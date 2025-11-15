// src/config/redis.js
const redis = require('redis');
const dotenv = require('dotenv');

dotenv.config();

const client = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error('Max Redis reconnection attempts reached');
        return new Error('Max retries reached');
      }
      return retries * 50;
    }
  }
});

client.on('error', (err) => console.error('Redis error:', err));
client.on('connect', () => console.log('✓ Redis connected'));

client.connect().catch(console.error);

module.exports = client;
