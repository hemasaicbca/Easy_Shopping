import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, register, getMe, updateProfile, requestPasswordReset, resetPassword, getDemoAccounts } from '../controllers/authController.js';
import { clearSession, protect } from '../middleware/auth.js';

import { completeSocialLogin, finishSocialVerification, listSocialProviders, startSocialLogin } from '../services/socialLogin.js';

const router = express.Router();

const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false });
router.post('/login', authLimit, login);
router.post('/logout', clearSession);
router.post('/password/forgot', authLimit, requestPasswordReset);
router.post('/password/reset', authLimit, resetPassword);
router.post('/register', authLimit, register);
router.get('/social/providers', listSocialProviders);
router.get('/social/verify-email', authLimit, finishSocialVerification);
router.get('/social/google', authLimit, startSocialLogin);
router.get('/social/google/callback', authLimit, completeSocialLogin);
router.get('/me', protect, getMe);
router.patch('/me', protect, updateProfile);
router.get('/demo-accounts', getDemoAccounts);

export default router;

