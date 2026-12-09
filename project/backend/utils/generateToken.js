const jwt = require('jsonwebtoken');

/**
 * Generate a JWT token for a given user ID
 * @param {string} userId - MongoDB ObjectId as string
 * @returns {string} - Signed JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'fallback_secret_key', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
