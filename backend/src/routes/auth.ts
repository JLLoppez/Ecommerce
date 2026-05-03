import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../index';
import { requireAuth, issueToken, AuthRequest } from '../middleware/auth';

const router = Router();

const registerSchema = z.object({
  name:     z.string().min(1, 'Name is required').max(100),
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
              .regex(/[A-Z]/, 'Must contain at least one uppercase letter'),
});

const loginSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1),
});

/* POST /api/auth/register */
router.post('/register', async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }
    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const hash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hash },
      select: { id: true, name: true, email: true, role: true },
    });

    const token = issueToken({ id: user.id, role: user.role });

    return res.status(201).json({ user, token });
  } catch (err) {
    console.error('[register]', err);
    return res.status(500).json({ error: 'Registration failed' });
  }
});

/* POST /api/auth/login */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    // Constant-time comparison avoids timing attacks
    const valid = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !valid) {
      // Same error message for both — don't leak whether email exists
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = issueToken({ id: user.id, role: user.role });
    const { password: _pw, ...safeUser } = user;

    return res.json({ user: safeUser, token });
  } catch (err) {
    console.error('[login]', err);
    return res.status(500).json({ error: 'Login failed' });
  }
});

/* POST /api/auth/logout */
router.post('/logout', (_req, res) => {
  res.clearCookie('auth_token');
  return res.json({ message: 'Logged out' });
});

/* GET /api/auth/me */
router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, name: true, email: true, role: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router;
