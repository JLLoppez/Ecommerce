import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

/* GET /api/products — paginated, filterable */
router.get('/', async (req: Request, res: Response) => {
  try {
    const {
      q, type, category, featured,
      sort = 'createdAt', dir = 'desc',
      page = '1', limit = '20',
    } = req.query as Record<string, string>;

    const take = Math.min(parseInt(limit) || 20, 100);
    const skip = (Math.max(parseInt(page) || 1, 1) - 1) * take;

    const where: any = {};
    if (q)        where.name     = { contains: q, mode: 'insensitive' };
    if (type)     where.type     = type.toUpperCase();
    if (featured) where.featured = true;
    if (category) where.category = { slug: category };

    const orderBy: any = ['name', 'price', 'stock', 'createdAt'].includes(sort)
      ? { [sort]: dir === 'asc' ? 'asc' : 'desc' }
      : { createdAt: 'desc' };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where, orderBy, take, skip,
        include: { category: { select: { id: true, name: true, slug: true } } },
      }),
      prisma.product.count({ where }),
    ]);

    return res.json({ products, total, page: parseInt(page), pages: Math.ceil(total / take) });
  } catch (err) {
    console.error('[GET /products]', err);
    return res.status(500).json({ error: 'Failed to fetch products' });
  }
});

/* GET /api/products/:slug */
router.get('/:slug', async (req: Request, res: Response) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { category: true },
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.json(product);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch product' });
  }
});

const productSchema = z.object({
  name:        z.string().min(1).max(200),
  description: z.string().min(1),
  price:       z.number().positive(),
  type:        z.enum(['PHYSICAL', 'DIGITAL']),
  stock:       z.number().int().min(0).optional().default(0),
  categoryId:  z.string().uuid(),
  featured:    z.boolean().optional().default(false),
  imageUrl:    z.string().url().optional().nullable(),
  fileUrl:     z.string().url().optional().nullable(),
});

/* POST /api/products — admin only */
router.post('/', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }
    const { name, ...rest } = parsed.data;

    // Auto-generate unique slug
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    let slug = base;
    let n = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${base}-${n++}`;
    }

    const product = await prisma.product.create({
      data: { name, slug, ...rest },
      include: { category: true },
    });
    return res.status(201).json(product);
  } catch (err) {
    console.error('[POST /products]', err);
    return res.status(500).json({ error: 'Failed to create product' });
  }
});

/* PATCH /api/products/:id — admin only */
router.patch('/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    // If name is changing, regenerate slug
    const data: any = { ...parsed.data };
    if (data.name) {
      const base = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
      if (existing && existing.name !== data.name) {
        let slug = base;
        let n = 1;
        while (await prisma.product.findUnique({ where: { slug } })) {
          slug = `${base}-${n++}`;
        }
        data.slug = slug;
      }
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data,
      include: { category: true },
    });
    return res.json(product);
  } catch {
    return res.status(500).json({ error: 'Failed to update product' });
  }
});

/* DELETE /api/products/:id — admin only */
router.delete('/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    await prisma.product.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Product deleted' });
  } catch {
    return res.status(500).json({ error: 'Failed to delete product' });
  }
});

export default router;
