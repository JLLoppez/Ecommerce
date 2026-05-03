import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

/* GET /api/categories */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    return res.json(categories);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

const categorySchema = z.object({
  name: z.string().min(1).max(100),
});

/* POST /api/categories — admin only */
router.post('/', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }
    const { name } = parsed.data;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const category = await prisma.category.create({ data: { name, slug } });
    return res.status(201).json(category);
  } catch {
    return res.status(500).json({ error: 'Failed to create category' });
  }
});

/* DELETE /api/categories/:id — admin only */
router.delete('/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const count = await prisma.product.count({ where: { categoryId: req.params.id } });
    if (count > 0) {
      return res.status(409).json({ error: `Cannot delete — category has ${count} products` });
    }
    await prisma.category.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Category deleted' });
  } catch {
    return res.status(500).json({ error: 'Failed to delete category' });
  }
});

export default router;
