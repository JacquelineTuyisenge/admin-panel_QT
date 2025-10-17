const express = require('express');
const router = express.Router();

// Controllers
const rolesController = require('../controllers/rolesController');

// Middlewares
const { authLogin, isAdmin } = require('../middlewares/auth');

// ----------------- Routes -----------------

// Anyone logged in can see roles
router.get('/', authLogin, rolesController.getRoles);

// Admin only
router.post('/', authLogin, isAdmin, rolesController.createRole);
router.get('/:id', authLogin, isAdmin, rolesController.getRoleById);
router.patch('/:id', authLogin, isAdmin, rolesController.updateRole);
router.delete('/:id', authLogin, isAdmin, rolesController.deleteRole);

module.exports = router;
