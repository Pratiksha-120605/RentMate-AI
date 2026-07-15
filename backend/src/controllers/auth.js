import { asyncHandler, AppError } from '../middlewares/errorHandler.js';
import { AuthService, UserService } from '../services/auth.js';
import { logger } from '../utils/logger.js';

const authService = new AuthService();
const userService = new UserService();

export class AuthController {
  static register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      throw new AppError('Name, email, and password are required', 400);
    }

    const result = await authService.register(name, email, password, role);
    res.status(201).json({ success: true, data: result });
  });

  static login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required', 400);
    }

    const result = await authService.login(email, password);
    res.status(200).json({ success: true, data: result });
  });

  static getProfile = asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.user.userId);
    res.status(200).json({ success: true, data: user });
  });

  static updateProfile = asyncHandler(async (req, res) => {
    const allowedFields = ['name', 'phone', 'avatar', 'bio', 'preferences'];
    const updateData = {};

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    const user = await userService.updateUser(req.user.userId, updateData);
    res.status(200).json({ success: true, data: user });
  });
}

export class UserController {
  static getTenantProfile = asyncHandler(async (req, res) => {
    const profile = await userService.getTenantProfile(req.params.id || req.user.userId);
    res.status(200).json({ success: true, data: profile });
  });

  static saveTenantProfile = asyncHandler(async (req, res) => {
    const profile = await userService.saveTenantProfile(req.user.userId, req.body);
    res.status(200).json({ success: true, data: profile });
  });

  static getUser = asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json({ success: true, data: user });
  });

  static getAllUsers = asyncHandler(async (req, res) => {
    const { role, limit, skip } = req.query;
    const users = await userService.getAllUsers({ role, limit: parseInt(limit) || 50, skip: parseInt(skip) || 0 });
    res.status(200).json({ success: true, data: users });
  });

  static suspendUser = asyncHandler(async (req, res) => {
    const user = await userService.suspendUser(req.params.id);
    res.status(200).json({ success: true, message: 'User suspended', data: user });
  });

  static deleteUser = asyncHandler(async (req, res) => {
    const result = await userService.deleteUser(req.params.id);
    res.status(200).json({ success: true, ...result });
  });
}
