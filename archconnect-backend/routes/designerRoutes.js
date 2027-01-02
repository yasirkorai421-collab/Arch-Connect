import express from 'express';
import {
  getDesigners,
  getDesigner,
  getPortfolio,
  updateDesignerProfile,
  addPortfolioItem,
  deletePortfolioItem,
  matchDesigners
} from '../controllers/designerController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Specific paths must be declared before /:id
router.get('/', getDesigners);
router.post('/match', protect, matchDesigners);
router.put('/profile', protect, authorize('designer'), updateDesignerProfile);
router.post('/portfolio', protect, authorize('designer'), addPortfolioItem);
router.delete('/portfolio/:itemId', protect, authorize('designer'), deletePortfolioItem);
router.get('/:id', getDesigner);
router.get('/:id/portfolio', getPortfolio);

export default router;
