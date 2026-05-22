import express from 'express';
import {
  listNotifications,
  getUnreadCount,
  markRead,
  markManyRead,
  createNotification,
  announceMeetingNotifications,
} from '../controllers/NotificationController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.get('/', protect, listNotifications);
router.get('/count', protect, getUnreadCount);
router.patch('/:id/read', protect, markRead);
router.patch('/read', protect, markManyRead);

// Create notification (VP only)
router.post('/', protect, authorizeRoles('vp'), createNotification);

// VP only - announce meeting-related notifications (submission/deadline/meeting)
router.post('/announce', protect, authorizeRoles('vp'), announceMeetingNotifications);

export default router;
