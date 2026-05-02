import { Request, Response } from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';

export async function getCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: { category: { select: { name: true, slug: true } } },
            },
          },
        },
      },
    });

    if (!cart) {
      const newCart = await prisma.cart.create({
        data: { userId },
        include: { items: { include: { product: true } } },
      });
      res.json(newCart);
      return;
    }

    res.json(cart);
  } catch {
    res.status(500).json({ message: 'Failed to fetch cart' });
  }
}

export async function addToCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { productId, quantity = 1 } = req.body;

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) { res.status(404).json({ message: 'Product not found' }); return; }
    if (product.type === 'PHYSICAL' && product.stock < quantity) {
      res.status(400).json({ message: 'Insufficient stock' });
      return;
    }

    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) cart = await prisma.cart.create({ data: { userId } });

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { cartId_productId: { cartId: cart.id, productId } },
        data: { quantity: existing.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
      });
    }

    const updated = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: { include: { category: { select: { name: true, slug: true } } } } } } },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ message: 'Failed to add to cart' });
  }
}

export async function updateCartItem(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { productId } = req.params;
    const { quantity } = req.body;

    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) { res.status(404).json({ message: 'Cart not found' }); return; }

    if (quantity <= 0) {
      await prisma.cartItem.delete({
        where: { cartId_productId: { cartId: cart.id, productId } },
      });
    } else {
      await prisma.cartItem.update({
        where: { cartId_productId: { cartId: cart.id, productId } },
        data: { quantity },
      });
    }

    const updated = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: { include: { category: { select: { name: true, slug: true } } } } } } },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ message: 'Failed to update cart' });
  }
}

export async function removeFromCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const { productId } = req.params;

    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) { res.status(404).json({ message: 'Cart not found' }); return; }

    await prisma.cartItem.delete({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    const updated = await prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: { include: { category: { select: { name: true, slug: true } } } } } } },
    });
    res.json(updated);
  } catch {
    res.status(500).json({ message: 'Failed to remove from cart' });
  }
}

export async function clearCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.userId;
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) { res.json({ message: 'Cart already empty' }); return; }
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    res.json({ message: 'Cart cleared' });
  } catch {
    res.status(500).json({ message: 'Failed to clear cart' });
  }
}
