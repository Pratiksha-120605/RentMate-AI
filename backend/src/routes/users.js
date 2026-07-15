import express from 'express';
import { authMiddleware, roleMiddleware } from '../middlewares/auth.js';
import { AuthController, UserController } from '../controllers/auth.js';

const router = express.Router();

// Auth routes (public)
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// User routes (protected)
router.get('/me', authMiddleware, AuthController.getProfile);
router.put('/me', authMiddleware, AuthController.updateProfile);
router.get('/me/tenant-profile', authMiddleware, UserController.getTenantProfile);
router.put('/me/tenant-profile', authMiddleware, UserController.saveTenantProfile);
router.get('/:id/tenant-profile', authMiddleware, UserController.getTenantProfile);
router.get('/:id', authMiddleware, UserController.getUser);

// Admin routes
router.get('/', authMiddleware, roleMiddleware('admin'), UserController.getAllUsers);
router.post('/:id/suspend', authMiddleware, roleMiddleware('admin'), UserController.suspendUser);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), UserController.deleteUser);

export default router;
