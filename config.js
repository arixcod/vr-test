require('dotenv').config();
module.exports = {
  AWS_REGION: process.env.AWS_REGION || 'ap-south-1',
  S3_BUCKET: process.env.S3_BUCKET || 'virtualdarshan',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/mandirwiki',
  REDIS_URI: process.env.REDIS_URI || 'redis://127.0.0.1:6379',
  PORT: process.env.PORT || 3000,
};