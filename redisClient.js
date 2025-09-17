const Redis = require('ioredis');
const { REDIS_URI } = require('./config');

const redis = new Redis(REDIS_URI);
redis.on('connect', () => console.log('Redis connected'));
redis.on('ready', () => console.log('Redis ready'));
redis.on('error', (err) => console.error('Redis error:', err));
redis.on('close', () => console.warn('Redis closed'));

module.exports = redis;