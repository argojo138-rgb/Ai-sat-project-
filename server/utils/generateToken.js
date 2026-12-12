const jwt = require('jsonwebtoken');

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    process.env.JWT_ACCESS_SECRET || 'aegis_dev_access_secret',
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || 'aegis_dev_refresh_secret',
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d' }
  );
};

module.exports = { generateAccessToken, generateRefreshToken };
