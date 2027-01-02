import express from 'express';
import {
  getMessages,
  sendMessage,
  markAsRead,
  getUnreadCount
} from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/unread', protect, getUnreadCount);
router.get('/:projectId', protect, getMessages);
router.post('/:projectId', protect, sendMessage);
router.put('/:projectId/read', protect, markAsRead);

export default router;
