import { Request, Response } from 'express';
import Stripe from 'stripe';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth.middleware';
import { buildPayFastPayload, verifyITN, PAYFAST_URL } from '../utils/payfast';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2023-10-16' });

// ─── Stripe ──────────────────────────────────────────────────────────────────

export async function createStripeIntent(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { orderId } = req.body;
    const userId = req.user!.userId;

    const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
    if (!order) { res.status(404).json({ message: 'Order not found' }); return; }
    if (order.status !== 'PENDING') { res.status(400).json({ message: 'Order already paid' }); return; }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.total * 100), // cents
      currency: 'zar',
      metadata: { orderId: order.id, userId },
    });

    res.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create payment intent' });
  }
}

export async function stripeWebhook(req: Request, res: Response): Promise<void> {
  const sig = req.headers['stripe-signature'] as string;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || '');
  } catch {
    res.status(400).json({ message: 'Webhook signature verification failed' });
    return;
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object as Stripe.PaymentIntent;
    const orderId = pi.metadata.orderId;

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID', paymentId: pi.id },
    });
    console.log(`✅ Order ${orderId} marked PAID via Stripe`);
  }

  if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object as Stripe.PaymentIntent;
    await prisma.order.update({
      where: { id: pi.metadata.orderId },
      data: { status: 'CANCELLED' },
    });
  }

  res.json({ received: true });
}

// ─── PayFast ─────────────────────────────────────────────────────────────────

export async function createPayFastPayment(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { orderId } = req.body;
    const userId = req.user!.userId;

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { user: { select: { name: true, email: true } } },
    });
    if (!order) { res.status(404).json({ message: 'Order not found' }); return; }
    if (order.status !== 'PENDING') { res.status(400).json({ message: 'Order already paid' }); return; }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const apiUrl = `http://localhost:${process.env.PORT || 5000}`;

    const nameParts = order.user.name.split(' ');
    const nameFirst = nameParts[0] || 'Customer';
    const nameLast = nameParts.slice(1).join(' ') || 'User';

    const payload = buildPayFastPayload({
      merchant_id: process.env.PAYFAST_MERCHANT_ID || '10000100',
      merchant_key: process.env.PAYFAST_MERCHANT_KEY || '46f0cd694581a',
      return_url: `${clientUrl}/order-success?orderId=${order.id}`,
      cancel_url: `${clientUrl}/checkout?cancelled=true`,
      notify_url: `${apiUrl}/api/payments/payfast-itn`,
      name_first: nameFirst,
      name_last: nameLast,
      email_address: order.user.email,
      m_payment_id: order.id,
      amount: order.total.toFixed(2),
      item_name: `Order #${order.id.slice(-8).toUpperCase()}`,
      item_description: 'Ecommerce Order',
    });

    res.json({ payfast_url: PAYFAST_URL, payload });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to initiate PayFast payment' });
  }
}

export async function payFastITN(req: Request, res: Response): Promise<void> {
  try {
    const data = req.body as Record<string, string>;
    const orderId = data['m_payment_id'];

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) { res.status(404).send('Order not found'); return; }

    const valid = verifyITN(data, order.total);
    if (!valid) { res.status(400).send('Invalid ITN'); return; }

    const paymentStatus = data['payment_status'];
    let newStatus: 'PAID' | 'CANCELLED' = 'PAID';
    if (paymentStatus === 'CANCELLED') newStatus = 'CANCELLED';

    await prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus, paymentId: data['pf_payment_id'] },
    });

    console.log(`✅ PayFast ITN: Order ${orderId} → ${newStatus}`);
    res.status(200).send('OK');
  } catch (error) {
    console.error(error);
    res.status(500).send('ITN processing failed');
  }
}
