const jwt = require('jsonwebtoken');
require('dotenv').config();

function authLogin(req, res, next) {
  const authHeader = req.headers.authorization;
  console.log('Auth Header:', authHeader);

  if (!authHeader) return res.status(403).json({ message: 'Access denied' });

  const token = authHeader.split(' ')[1];
  console.log('Token:', token);

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_KEY || 'secret');
    console.log('Decoded Token:', decoded);
    
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
}

function isAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return res.status(401).json({ message: 'Admin only' });
  next();
}

module.exports = { authLogin, isAdmin };
