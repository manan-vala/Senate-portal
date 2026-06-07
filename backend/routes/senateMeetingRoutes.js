import express from 'express';
import {
  getUpcoming,
  getPublicMeetings,
  getStats,
  getMeetings,
  getMeetingById,
  createMeeting,
  updateMeeting,
  openSubmissions,
  closeSubmissions,
  scheduleConfirmed,
  addAnnouncement,
  removeAnnouncement,
  notifyMeetingMembers,
  deleteMeeting
} from '../controllers/senateMeetingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public Routes
router.get('/upcoming', getUpcoming);
router.get('/public', getPublicMeetings);
router.get('/stats', getStats);

// Protected Routes (All Roles)
router.get('/', protect, roleMiddleware('vp', 'senator', 'gs', 'campus_janta'), getMeetings);
router.get('/:id', protect, roleMiddleware('vp', 'senator', 'gs', 'campus_janta'), getMeetingById);

// Protected Routes (VP Only)
router.post('/', protect, roleMiddleware('vp'), createMeeting);
router.patch('/:id', protect, roleMiddleware('vp'), updateMeeting);
router.delete('/:id', protect, roleMiddleware('vp'), deleteMeeting);

router.patch('/:id/open', protect, roleMiddleware('vp'), openSubmissions);
router.post('/:id/notify-members', protect, roleMiddleware('vp'), notifyMeetingMembers);
router.patch('/:id/close', protect, roleMiddleware('vp'), closeSubmissions);
router.patch('/:id/schedule', protect, roleMiddleware('vp'), scheduleConfirmed);

router.post('/:id/announcements', protect, roleMiddleware('vp'), addAnnouncement);
router.delete('/:id/announcements/:announcementIndex', protect, roleMiddleware('vp'), removeAnnouncement);

export default router;
