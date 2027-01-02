import express from 'express';
import {
  getPendingDesigners,
  approveDesigner,
  rejectDesigner,
  getAllUsers,
  setUserRole,
  deleteUser,
  getAdminStats
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/pending-designers', getPendingDesigners);
router.get('/users', getAllUsers);
router.put('/designers/:id/approve', approveDesigner);
router.put('/designers/:id/reject', rejectDesigner);
router.put('/users/:id/role', setUserRole);
router.delete('/users/:id', deleteUser);

export default router;
