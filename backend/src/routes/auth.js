const express = require('express');
const router = express.Router();

// Middleware imports
const { validateRegisterInput, validateLoginInput } = require('../middlewares/validation');
const { authMiddleware, roleMiddleware } = require('../middlewares/auth');

// Controller imports
const { AuthController } = require('../controllers/auth');

// Register route
router.post('/register', validateRegisterInput, AuthController.register);

// Login route
router.post('/login', validateLoginInput, AuthController.login);

// Profile route
router.get('/me', authMiddleware, AuthController.getProfile);

module.exports = router;