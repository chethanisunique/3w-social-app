import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, me, signup } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Slows down password guessing.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});

router.post('/signup', limiter, signup);
router.post('/login', limiter, login);
router.get('/me', requireAuth, me);

export default router;
