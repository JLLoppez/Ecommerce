import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();
router.use(requireAuth, requireAdmin);

/* GET /api/admin/stats */
router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const [totalUsers, totalProducts, totalOrders, revenueResult] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
        _sum: { total: true },
      }),
    ]);

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } },
    });

    return res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueResult._sum.total || 0,
      recentOrders,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

/* GET /api/admin/products */
router.get('/products', async (_req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(products);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch products' });
  }
});

/* GET /api/admin/orders */
router.get('/orders', async (_req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(orders);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

const statusSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']),
});

/* PATCH /api/admin/orders/:id/status */
router.patch('/orders/:id/status', async (req: Request, res: Response) => {
  try {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid status' });
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data:  { status: parsed.data.status },
    });
    return res.json(order);
  } catch {
    return res.status(500).json({ error: 'Failed to update order status' });
  }
});

/* GET /api/admin/users */
router.get('/users', async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true, name: true, email: true, role: true, createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(users);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
});

export default router;
