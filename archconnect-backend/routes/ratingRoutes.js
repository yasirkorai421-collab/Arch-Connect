import express from 'express';
import {
  submitProjectRating,
  getUserRatings,
  getAverageRating
} from '../controllers/ratingController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/projects/:projectId', protect, submitProjectRating);
router.get('/user/:userId/average', getAverageRating);
router.get('/user/:userId', getUserRatings);

export default router;
