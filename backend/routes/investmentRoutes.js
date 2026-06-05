import express from 'express';
import { body } from 'express-validator';
import { createInvestment, getInvestment, listInvestments, listPlans } from '../controllers/investmentController.js';
import { auth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(auth);

router.get('/plans', listPlans);
router.post(
  '/',
  [
    body('planId').isMongoId().withMessage('A valid planId is required'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be greater than zero')
  ],
  validateRequest,
  createInvestment
);
router.get('/', listInvestments);
router.get('/:id', getInvestment);

export default router;
