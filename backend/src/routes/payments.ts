import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import { prisma } from '../index';
import { verifyITN } from '../utils/payfast';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2023-10-16' });

/* POST /api/payments/stripe-webhook
   NOTE: This route receives raw body (registered in index.ts before JSON middleware) */
router.post('/stripe-webhook', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || '');
  } catch {
    return res.status(400).json({ error: 'Webhook signature verification failed' });
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent;
    await prisma.order.update({
      where: { id: pi.metadata.orderId },
      data:  { status: 'PAID', paymentId: pi.id },
    });
    console.log(`✅ Stripe: Order ${pi.metadata.orderId} → PAID`);
  }

  if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object as Stripe.PaymentIntent;
    await prisma.order.update({
      where: { id: pi.metadata.orderId },
      data:  { status: 'CANCELLED' },
    });
  }

  return res.json({ received: true });
});

/* POST /api/payments/payfast-itn
   PayFast Instant Transaction Notification */
router.post('/payfast-itn', async (req: Request, res: Response) => {
  try {
    const data = req.body as Record<string, string>;
    const orderId = data['m_payment_id'];

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return res.status(404).send('Order not found');

    const valid = verifyITN(data, order.total);
    if (!valid) return res.status(400).send('Invalid ITN signature');

    const paymentStatus = data['payment_status'];
    const newStatus: 'PAID' | 'CANCELLED' = paymentStatus === 'CANCELLED' ? 'CANCELLED' : 'PAID';

    await prisma.order.update({
      where: { id: orderId },
      data:  { status: newStatus, paymentId: data['pf_payment_id'] ?? null },
    });

    console.log(`✅ PayFast ITN: Order ${orderId} → ${newStatus}`);
    return res.status(200).send('OK');
  } catch (err) {
    console.error('[PayFast ITN]', err);
    return res.status(500).send('ITN processing failed');
  }
});

export default router;
