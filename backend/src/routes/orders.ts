import { Router, Response } from 'express';
import { z } from 'zod';
import Stripe from 'stripe';
import { prisma } from '../index';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';
import { buildPayFastPayload, PAYFAST_URL } from '../utils/payfast';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2023-10-16' });

const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity:  z.number().int().positive(),
  })).min(1),
  shippingDetails: z.object({
    firstName:  z.string().min(1),
    lastName:   z.string().min(1),
    email:      z.string().email(),
    phone:      z.string().optional(),
    address:    z.string().min(1),
    city:       z.string().min(1),
    postalCode: z.string().min(1),
    country:    z.string().length(2),
  }),
  paymentMethod: z.enum(['PAYFAST', 'STRIPE']),
});

/* POST /api/orders — create order + initiate payment */
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }
    const { items, shippingDetails, paymentMethod } = parsed.data;

    // Fetch & validate products
    const products = await Promise.all(
      items.map(i => prisma.product.findUnique({ where: { id: i.productId } }))
    );

    for (let i = 0; i < items.length; i++) {
      const p = products[i];
      if (!p) return res.status(404).json({ error: `Product not found: ${items[i].productId}` });
      if (p.type === 'PHYSICAL' && p.stock < items[i].quantity) {
        return res.status(400).json({ error: `Insufficient stock for: ${p.name}` });
      }
    }

    const total = items.reduce((sum, item, i) => sum + products[i]!.price * item.quantity, 0);

    // Create order + decrement stock in a single transaction
    const order = await prisma.$transaction(async tx => {
      const o = await tx.order.create({
        data: {
          userId:          req.user!.id,
          total,
          status:          'PENDING',
          paymentMethod,
          shippingDetails: shippingDetails as any,
          items: {
            create: items.map((item, i) => ({
              productId: item.productId,
              quantity:  item.quantity,
              price:     products[i]!.price,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });

      // Decrement stock for physical products only
      await Promise.all(
        items.map((item, i) => {
          if (products[i]!.type === 'PHYSICAL') {
            return tx.product.update({
              where: { id: item.productId },
              data:  { stock: { decrement: item.quantity } },
            });
          }
        })
      );

      return o;
    });

    // ── PayFast ──────────────────────────────────────────────────────────────
    if (paymentMethod === 'PAYFAST') {
      const payload = buildPayFastPayload({
        merchant_id:  process.env.PAYFAST_MERCHANT_ID  || '10000100',
        merchant_key: process.env.PAYFAST_MERCHANT_KEY || '46f0cd694581a',
        return_url:   `${process.env.FRONTEND_URL}/orders`,
        cancel_url:   `${process.env.FRONTEND_URL}/checkout?cancelled=true`,
        notify_url:   `${process.env.BACKEND_URL}/api/payments/payfast-itn`,
        name_first:   shippingDetails.firstName,
        name_last:    shippingDetails.lastName,
        email_address: shippingDetails.email,
        m_payment_id: order.id,
        amount:       total.toFixed(2),
        item_name:    `LUXE Order #${order.id.slice(-8).toUpperCase()}`,
        item_description: `${items.length} item(s)`,
      });

      return res.json({ order, paymentUrl: PAYFAST_URL, payload });
    }

    // ── Stripe ───────────────────────────────────────────────────────────────
    if (paymentMethod === 'STRIPE') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount:   Math.round(total * 100), // cents
        currency: 'zar',
        metadata: { orderId: order.id, userId: req.user!.id },
      });

      return res.json({ order, clientSecret: paymentIntent.client_secret });
    }
  } catch (err) {
    console.error('[POST /orders]', err);
    return res.status(500).json({ error: 'Failed to create order' });
  }
});

/* GET /api/orders/my */
router.get('/my', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where:   { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: { product: { select: { name: true, price: true, type: true, imageUrl: true } } },
        },
      },
    });
    return res.json(orders);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

/* GET /api/orders — admin: all orders */
router.get('/', requireAuth, requireAdmin, async (_req, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true, email: true } }, items: true },
    });
    return res.json(orders);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

export default router;
