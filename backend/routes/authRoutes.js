import express from 'express';
import {
  redirectToMicrosoftLogin,
  handleMicrosoftCallback,
  getCurrentMicrosoftUser,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/microsoft', redirectToMicrosoftLogin);
router.get('/microsoft/callback', handleMicrosoftCallback);
router.get('/me', protect, getCurrentMicrosoftUser);

export default router;