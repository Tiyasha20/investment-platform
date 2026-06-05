import express from 'express';
import { getReferralIncome, getReferralTree } from '../controllers/referralController.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

router.use(auth);
router.get('/tree', getReferralTree);
router.get('/income', getReferralIncome);

export default router;
