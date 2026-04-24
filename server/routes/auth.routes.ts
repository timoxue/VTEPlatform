import { Router } from 'express';
import { z } from 'zod';
import { login, refreshAccessToken, getUserById } from '../services/auth.service.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await login(email, password);

    if (!result) {
      res.status(401).json({ success: false, error: 'Invalid credentials' });
      return;
    }

    res.json({ success: true, data: result });
  } catch (e) {
    if (e instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'Invalid input', details: e.errors });
      return;
    }
    throw e;
  }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const accessToken = await refreshAccessToken(refreshToken);

    if (!accessToken) {
      res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
      return;
    }

    res.json({ success: true, data: { accessToken } });
  } catch (e) {
    if (e instanceof z.ZodError) {
      res.status(400).json({ success: false, error: 'Invalid input' });
      return;
    }
    throw e;
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  const user = await getUserById(req.user!.userId);
  if (!user) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }
  res.json({ success: true, data: user });
});

export default router;
