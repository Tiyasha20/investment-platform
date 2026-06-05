import express from 'express';
import { body } from 'express-validator';
import { runROI } from '../controllers/adminController.js';
import { adminOnly, auth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(auth, adminOnly);

router.post(
  '/run-roi',
  [
    body('date').optional({ checkFalsy: true }).isISO8601().withMessage('Date must be ISO-8601'),
    body('force').optional().isBoolean().withMessage('force must be a boolean')
  ],
  validateRequest,
  runROI
);

export default router;
