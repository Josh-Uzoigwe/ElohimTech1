import { Router } from 'express';
import { login, getProfile, changePassword } from '../controllers';
import { authMiddleware } from '../middleware/auth';
import { createRateLimiter } from '../middleware/security';

const router = Router();

const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 15,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
});

router.post('/login', authLimiter, login);
router.get('/profile', authMiddleware, getProfile);
router.post('/change-password', authMiddleware, authLimiter, changePassword);

export default router;
