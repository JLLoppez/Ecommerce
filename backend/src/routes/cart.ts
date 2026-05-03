import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../index';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

const cartInclude = {
  items: {
    include: {
      product: {
        include: { category: { select: { name: true, slug: true } } },
      },
    },
  },
};

/** Ensure cart exists for user, creating it if needed */
async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where:  { userId },
    update: {},
    create: { userId },
    include: cartInclude,
  });
}

/* GET /api/cart */
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const cart = await getOrCreateCart(req.user!.id);
    return res.json(cart);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

const addItemSchema = z.object({
  productId: z.string().uuid(),
  quantity:  z.number().int().positive().default(1),
});

/* POST /api/cart/items */
router.post('/items', async (req: AuthRequest, res: Response) => {
  try {
    const parsed = addItemSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }
    const { productId, quantity } = parsed.data;

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (product.type === 'PHYSICAL' && product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    const cart = await getOrCreateCart(req.user!.id);

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { cartId_productId: { cartId: cart.id, productId } },
        data:  { quantity: existing.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
      });
    }

    const updated = await prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
    return res.json(updated);
  } catch (err) {
    console.error('[POST /cart/items]', err);
    return res.status(500).json({ error: 'Failed to add to cart' });
  }
});

/* PATCH /api/cart/items/:itemId */
router.patch('/items/:itemId', async (req: AuthRequest, res: Response) => {
  try {
    const { quantity } = req.body;
    if (typeof quantity !== 'number' || quantity < 0) {
      return res.status(400).json({ error: 'Invalid quantity' });
    }

    const cart = await prisma.cart.findUnique({ where: { userId: req.user!.id } });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });

    if (quantity === 0) {
      await prisma.cartItem.delete({ where: { id: req.params.itemId } });
    } else {
      await prisma.cartItem.update({
        where: { id: req.params.itemId },
        data:  { quantity },
      });
    }

    const updated = await prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
    return res.json(updated);
  } catch {
    return res.status(500).json({ error: 'Failed to update cart item' });
  }
});

/* DELETE /api/cart/items/:itemId */
router.delete('/items/:itemId', async (req: AuthRequest, res: Response) => {
  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user!.id } });
    if (!cart) return res.status(404).json({ error: 'Cart not found' });
    await prisma.cartItem.delete({ where: { id: req.params.itemId } });
    const updated = await prisma.cart.findUnique({ where: { id: cart.id }, include: cartInclude });
    return res.json(updated);
  } catch {
    return res.status(500).json({ error: 'Failed to remove cart item' });
  }
});

/* DELETE /api/cart */
router.delete('/', async (req: AuthRequest, res: Response) => {
  try {
    const cart = await prisma.cart.findUnique({ where: { userId: req.user!.id } });
    if (!cart) return res.json({ message: 'Cart already empty' });
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return res.json({ message: 'Cart cleared' });
  } catch {
    return res.status(500).json({ error: 'Failed to clear cart' });
  }
});

export default router;
