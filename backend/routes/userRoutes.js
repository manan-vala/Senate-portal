import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
} from '../controllers/userController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// (All Roles) - Self Management
router.get('/profile', protect, getUserProfile);
router.patch('/profile', protect, updateUserProfile);

// (VP Only) - Admin Management
router.get('/', protect, authorizeRoles('vp'), getAllUsers);
router.patch('/:id/role', protect, authorizeRoles('vp'), updateUserRole);
router.patch('/:id/status', protect, authorizeRoles('vp'), toggleUserStatus);

export default router;
