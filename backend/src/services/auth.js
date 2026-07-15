import bcryptjs from 'bcryptjs';
import { User } from '../models/User.js';
import { TenantProfile } from '../models/TenantProfile.js';
import { AppError } from '../middlewares/errorHandler.js';
import { generateToken } from '../middlewares/auth.js';
import { logger } from '../utils/logger.js';

export class AuthService {
  async register(name, email, password, role = 'tenant') {
    try {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        throw new AppError('Email already registered', 400);
      }

      const hashedPassword = await bcryptjs.hash(password, 10);
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,
      });

      const token = generateToken(user._id.toString(), user.email, user.role);
      
      return {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      };
    } catch (error) {
      logger.error('Registration failed:', error.message);
      throw error;
    }
  }

  async login(email, password) {
    try {
      const user = await User.findOne({ email });
      if (!user) {
        throw new AppError('Invalid email or password', 401);
      }

      const isPasswordValid = await bcryptjs.compare(password, user.password);
      if (!isPasswordValid) {
        throw new AppError('Invalid email or password', 401);
      }

      user.lastLogin = new Date();
      await user.save();

      const token = generateToken(user._id.toString(), user.email, user.role);

      return {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      };
    } catch (error) {
      logger.error('Login failed:', error.message);
      throw error;
    }
  }
}

export class UserService {
  async getTenantProfile(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new AppError('User not found', 404);
      }
      
      const profile = await TenantProfile.findOne({ tenantId: userId });
      if (!profile) {
        return null;
      }

      return {
        userId: user._id,
        fullName: user.name,
        email: user.email,
        phone: user.phone || '',
        preferredLocation: profile.preferredLocation,
        minBudget: profile.budgetMin,
        maxBudget: profile.budgetMax,
        moveInDate: profile.moveInDate ? profile.moveInDate.toISOString().slice(0, 10) : '',
        roomPreference: profile.roomPreference,
      };
    } catch (error) {
      logger.error('Get tenant profile failed:', error.message);
      throw error;
    }
  }

  async saveTenantProfile(userId, data) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        {
          name: data.fullName,
          phone: data.phone,
        },
        { new: true }
      );

      if (!user) {
        throw new AppError('User not found', 404);
      }

      const profile = await TenantProfile.findOneAndUpdate(
        { tenantId: userId },
        {
          preferredLocation: data.preferredLocation,
          budgetMin: data.minBudget,
          budgetMax: data.maxBudget,
          moveInDate: new Date(data.moveInDate),
          roomPreference: data.roomPreference,
        },
        { upsert: true, new: true }
      );

      return {
        userId: user._id,
        fullName: user.name,
        email: user.email,
        phone: user.phone || '',
        preferredLocation: profile.preferredLocation,
        minBudget: profile.budgetMin,
        maxBudget: profile.budgetMax,
        moveInDate: profile.moveInDate ? profile.moveInDate.toISOString().slice(0, 10) : '',
        roomPreference: profile.roomPreference,
      };
    } catch (error) {
      logger.error('Save tenant profile failed:', error.message);
      throw error;
    }
  }

  async getUserById(userId) {
    try {
      const user = await User.findById(userId).select('-password');
      if (!user) {
        throw new AppError('User not found', 404);
      }
      return user;
    } catch (error) {
      logger.error('Get user failed:', error.message);
      throw error;
    }
  }

  async updateUser(userId, data) {
    try {
      const user = await User.findByIdAndUpdate(userId, data, {
        new: true,
        runValidators: true,
      }).select('-password');

      if (!user) {
        throw new AppError('User not found', 404);
      }

      return user;
    } catch (error) {
      logger.error('Update user failed:', error.message);
      throw error;
    }
  }

  async getAllUsers(filters = {}) {
    try {
      const query = {};
      if (filters.role) query.role = filters.role;
      if (filters.isActive !== undefined) query.isActive = filters.isActive;

      return await User.find(query)
        .select('-password')
        .limit(filters.limit || 50)
        .skip(filters.skip || 0);
    } catch (error) {
      logger.error('Get users failed:', error.message);
      throw error;
    }
  }

  async suspendUser(userId) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { isActive: false },
        { new: true }
      ).select('-password');

      if (!user) {
        throw new AppError('User not found', 404);
      }

      return user;
    } catch (error) {
      logger.error('Suspend user failed:', error.message);
      throw error;
    }
  }

  async deleteUser(userId) {
    try {
      const user = await User.findByIdAndDelete(userId);
      if (!user) {
        throw new AppError('User not found', 404);
      }
      return { message: 'User deleted successfully' };
    } catch (error) {
      logger.error('Delete user failed:', error.message);
      throw error;
    }
  }
}
