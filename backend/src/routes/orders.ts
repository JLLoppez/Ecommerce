import { Router, Request, Response } from 'express';
import { z } from 'zod';
import crypto from 'crypto';
import { prisma } from '../index';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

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

/* POST /api/orders */
router.post('/', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = orderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }
    const { items, shippingDetails, paymentMethod } = parsed.data;

    // Fetch products & validate stock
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

    const total = items.reduce((sum, item, i) => {
      return sum + products[i]!.price * item.quantity;
    }, 0);

    // Create order in transaction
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

      // Decrement stock for physical products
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

    // Build payment URL
    if (paymentMethod === 'PAYFAST') {
      const pfData = {
        merchant_id:  process.env.PAYFAST_MERCHANT_ID!,
        merchant_key: process.env.PAYFAST_MERCHANT_KEY!,
        return_url:   `${process.env.FRONTEND_URL}/orders`,
        cancel_url:   `${process.env.FRONTEND_URL}/checkout`,
        notify_url:   `${process.env.BACKEND_URL}/api/orders/payfast/webhook`,
        m_payment_id: order.id,
        amount:       total.toFixed(2),
        item_name:    `LUXE Order #${order.id.slice(-8).toUpperCase()}`,
        email_address: shippingDetails.email,
      };
      const pfString = Object.entries(pfData)
        .map(([k, v]) => `${k}=${encodeURIComponent(v ?? '')}`)
        .join('&');
      const signature = crypto.createHash('md5').update(pfString + `&passphrase=${process.env.PAYFAST_PASSPHRASE}`).digest('hex');

      const isSandbox = process.env.NODE_ENV !== 'production';
      const pfBaseUrl = isSandbox
        ? 'https://sandbox.payfast.co.za/eng/process'
        : 'https://www.payfast.co.za/eng/process';

      return res.json({
        order,
        paymentUrl: `${pfBaseUrl}?${pfString}&signature=${signature}`,
      });
    }

    if (paymentMethod === 'STRIPE') {
      // TODO: Complete Stripe integration
      // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
      // const paymentIntent = await stripe.paymentIntents.create({
      //   amount: Math.round(total * 100),
      //   currency: 'zar',
      //   metadata: { orderId: order.id },
      // });
      // return res.json({ order, clientSecret: paymentIntent.client_secret });
      return res.status(501).json({
        error: 'Stripe payment is not yet fully integrated. Please use PayFast.',
      });
    }
  } catch (err) {
    console.error('[POST /orders]', err);
    return res.status(500).json({ error: 'Failed to create order' });
  }
});

/* POST /api/orders/payfast/webhook */
router.post('/payfast/webhook', async (req: Request, res: Response) => {
  try {
    const { m_payment_id, payment_status } = req.body;

    if (payment_status === 'COMPLETE') {
      await prisma.order.update({
        where: { id: m_payment_id },
        data: { status: 'PAID' },
      });
    }

    return res.status(200).send('OK');
  } catch (err) {
    console.error('[PayFast webhook]', err);
    return res.status(500).send('Error');
  }
});

/* GET /api/orders/my */
router.get('/my', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user!.id },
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

/* GET /api/orders (admin) */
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
