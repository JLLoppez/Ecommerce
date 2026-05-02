import { Router } from 'express';
import { createStripeIntent, stripeWebhook, createPayFastPayment, payFastITN } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Stripe webhook must use raw body (configured in index.ts)
router.post('/stripe-webhook', stripeWebhook);

// PayFast ITN (server-to-server, no auth)
router.post('/payfast-itn', payFastITN);

router.post('/stripe-intent', authenticate, createStripeIntent);
router.post('/payfast-init', authenticate, createPayFastPayment);

export default router;
