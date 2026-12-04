import { Router } from 'express';
import {
    confirmSale,
    getReceipt,
    getOrders,
    updateOrderStatus,
} from '../controllers';
import { authMiddleware } from '../middleware/auth';
import { createRateLimiter } from '../middleware/security';

const router = Router();

const receiptLookupLimiter = createRateLimiter({
    windowMs: 5 * 60 * 1000,
    maxRequests: 30,
    message: 'Too many receipt lookup requests. Please wait a few minutes and try again.',
});

// Public route (for receipt lookup)
router.get('/receipt/:id', receiptLookupLimiter, getReceipt);

// Admin routes
router.get('/', authMiddleware, getOrders);
router.post('/confirm', authMiddleware, confirmSale);
router.patch('/:id', authMiddleware, updateOrderStatus);

export default router;
