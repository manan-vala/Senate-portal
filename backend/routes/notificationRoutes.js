import express from 'express';
import {
  listNotifications,
  getUnreadCount,
  markRead,
  markManyRead,
  createNotification,
  announceMeetingNotifications,
} from '../controllers/NotificationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All routes require authentication
router.get('/', protect, listNotifications);
router.get('/count', protect, getUnreadCount);
router.patch('/:id/read', protect, markRead);
router.patch('/read', protect, markManyRead);

// Create notification (VP only)
router.post('/', protect, roleMiddleware('vp'), createNotification);

// VP only - announce meeting-related notifications (submission/deadline/meeting)
router.post('/announce', protect, roleMiddleware('vp'), announceMeetingNotifications);

export default router;
