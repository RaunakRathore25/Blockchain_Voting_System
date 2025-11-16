require('dotenv').config();

module.exports = {
  jwt: {
    secret: process.env.JWT_SECRET || 'supersecretkey',
    expire: '7d',
  },
  mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/voting-system',
  blockchain: {
    provider: process.env.PROVIDER_URL || 'http://127.0.0.1:7545', // Ganache
  },
};
