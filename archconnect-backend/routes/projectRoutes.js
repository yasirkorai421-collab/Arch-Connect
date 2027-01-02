import express from 'express';
import multer from 'multer';
import {
  getProjects,
  getProject,
  submitProposal,
  getProposals,
  hireDesigner,
  uploadFiles,
  requestRevision,
  completeProject,
  addMilestone,
  updateMilestone,
  updateProject
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

const router = express.Router();

router.get('/', protect, getProjects);

// Specific action paths before /:id
router.post('/proposal/:requestId', protect, submitProposal);
router.get('/proposals/:requestId', protect, getProposals);
router.post('/hire/:proposalId', protect, hireDesigner);

router.get('/:id', protect, getProject);
router.put('/:id', protect, updateProject);
router.put('/:id/complete', protect, completeProject);
router.post('/:id/files', protect, upload.single('file'), uploadFiles);
router.post('/:id/revision', protect, requestRevision);
router.post('/:id/milestones', protect, addMilestone);
router.put('/:id/milestones/:milestoneId', protect, updateMilestone);

export default router;
