import express from 'express';
import {
  createRequest,
  getRequests,
  getRequest,
  updateRequest,
  deleteRequest
} from '../controllers/requestController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/', protect, authorize('client'), createRequest);
router.get('/', getRequests);
router.get('/:id', getRequest);
router.put('/:id', protect, authorize('client'), updateRequest);
router.delete('/:id', protect, authorize('client'), deleteRequest);

export default router;
