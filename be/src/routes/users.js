const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const userValidation = require('../middlewares/validateUser');
const updateUserValidation = require('../middlewares/userUpdate');
const { authLogin, isAdmin } = require('../middlewares/auth');

// Public routes
router.get('/public-key', userController.getPublicKey);

// Admin routes
router.post('/', userValidation, isAdmin, userController.createUser);
router.get('/', isAdmin, userController.getUsers);

// Authenticated routes
router.patch('/:id', updateUserValidation, authLogin, userController.updateUser);
router.delete('/:id', authLogin, userController.deleteUser);

// Single user route (anyone)
router.get('/:id', userController.getUserById);

module.exports = router;
