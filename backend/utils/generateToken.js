const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'lms_super_secret_jwt_key_2026_academic_project', {
    expiresIn: '30d'
  });
};

module.exports = generateToken;
