import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  syncMicrosoftProfile,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = express.Router();

// (All Roles) - Self Management
router.get('/profile', protect, getUserProfile);
router.patch('/profile', protect, updateUserProfile);
router.post('/profile/sync', protect, syncMicrosoftProfile);

// (VP Only) - Admin Management
router.get('/', protect, roleMiddleware('vp'), getAllUsers);
router.patch('/:id/role', protect, roleMiddleware('vp'), updateUserRole);
router.patch('/:id/status', protect, roleMiddleware('vp'), toggleUserStatus);

export default router;
