const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Register (anyone can register)
router.post('/register', authController.register);

// Login
router.post('/login', authController.login);

// Logout
router.post('/logout', authController.logout);

module.exports = router;
