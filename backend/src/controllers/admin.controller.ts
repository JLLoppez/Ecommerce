import { Request, Response } from 'express';
import { prisma } from '../index';

// ─── Products ─────────────────────────────────────────────────────────────────

export async function adminGetProducts(_req: Request, res: Response): Promise<void> {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(products);
  } catch {
    res.status(500).json({ message: 'Failed to fetch products' });
  }
}

export async function adminCreateProduct(req: Request, res: Response): Promise<void> {
  try {
    const { name, description, price, stock, type, imageUrl, downloadUrl, categoryId, featured } = req.body;

    // Generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();

    const product = await prisma.product.create({
      data: { name, slug, description, price: parseFloat(price), stock: parseInt(stock) || 0, type, imageUrl, downloadUrl, categoryId, featured: featured || false },
      include: { category: true },
    });
    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create product' });
  }
}

export async function adminUpdateProduct(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { name, description, price, stock, type, imageUrl, downloadUrl, categoryId, featured } = req.body;

    const data: any = {};
    if (name !== undefined) { data.name = name; data.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + id.slice(-6); }
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = parseFloat(price);
    if (stock !== undefined) data.stock = parseInt(stock);
    if (type !== undefined) data.type = type;
    if (imageUrl !== undefined) data.imageUrl = imageUrl;
    if (downloadUrl !== undefined) data.downloadUrl = downloadUrl;
    if (categoryId !== undefined) data.categoryId = categoryId;
    if (featured !== undefined) data.featured = featured;

    const product = await prisma.product.update({ where: { id }, data, include: { category: true } });
    res.json(product);
  } catch {
    res.status(500).json({ message: 'Failed to update product' });
  }
}

export async function adminDeleteProduct(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted' });
  } catch {
    res.status(500).json({ message: 'Failed to delete product' });
  }
}

// ─── Categories ───────────────────────────────────────────────────────────────

export async function adminCreateCategory(req: Request, res: Response): Promise<void> {
  try {
    const { name } = req.body;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const category = await prisma.category.create({ data: { name, slug } });
    res.status(201).json(category);
  } catch {
    res.status(500).json({ message: 'Failed to create category' });
  }
}

export async function adminDeleteCategory(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.category.delete({ where: { id } });
    res.json({ message: 'Category deleted' });
  } catch {
    res.status(500).json({ message: 'Failed to delete category' });
  }
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function adminGetOrders(_req: Request, res: Response): Promise<void> {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
}

export async function adminUpdateOrderStatus(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ message: 'Invalid status' });
      return;
    }

    const order = await prisma.order.update({ where: { id }, data: { status } });
    res.json(order);
  } catch {
    res.status(500).json({ message: 'Failed to update order' });
  }
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function adminGetUsers(_req: Request, res: Response): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { orders: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
}

export async function adminGetStats(_req: Request, res: Response): Promise<void> {
  try {
    const [totalUsers, totalProducts, totalOrders, revenueResult] = await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({ where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } }, _sum: { total: true } }),
    ]);

    const recentOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } } },
    });

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueResult._sum.total || 0,
      recentOrders,
    });
  } catch {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
}
