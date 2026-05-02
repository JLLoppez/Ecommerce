import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ShippingAddress } from '../types';
import api from '../api/client';
import toast from 'react-hot-toast';
import { CreditCard, Building2, ShoppingBag } from 'lucide-react';

type PaymentMethod = 'stripe' | 'payfast';

const ZA_PROVINCES = ['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','North West','Northern Cape','Western Cape'];

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [payMethod, setPayMethod] = useState<PaymentMethod>('payfast');
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState<ShippingAddress>({
    firstName: user?.name.split(' ')[0] || '',
    lastName: user?.name.split(' ').slice(1).join(' ') || '',
    street: '', city: '', province: 'Western Cape', postalCode: '', country: 'South Africa',
  });

  const hasPhysical = cart?.items.some(i => i.product.type === 'PHYSICAL');

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <ShoppingBag size={48} className="text-charcoal-600 mx-auto mb-4" />
        <p className="font-display text-2xl text-ivory-300/60">Your cart is empty</p>
        <Link to="/products" className="btn-primary mt-6 inline-block">Shop Now</Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in'); return; }
    setLoading(true);

    try {
      // 1. Create order
      const { data: order } = await api.post('/orders', {
        paymentMethod: payMethod,
        shippingAddress: hasPhysical ? address : null,
      });

      // 2. Initiate payment
      if (payMethod === 'payfast') {
        const { data: pfData } = await api.post('/payments/payfast-init', { orderId: order.id });

        // Build and submit PayFast form
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = pfData.payfast_url;
        Object.entries(pfData.payload as Record<string, string>).forEach(([key, value]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value;
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();

      } else {
        // Stripe — redirect to Stripe checkout page (simplified flow)
        const { data: intentData } = await api.post('/payments/stripe-intent', { orderId: order.id });
        // In a full implementation you'd use Stripe Elements here
        // For now navigate to a confirmation page with the client secret
        navigate(`/checkout/stripe?orderId=${order.id}&clientSecret=${intentData.clientSecret}`);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Checkout failed');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">
      <h1 className="section-title mb-2">Checkout</h1>
      <div className="gold-divider mb-8" />

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left: Address + Payment */}
          <div className="lg:col-span-2 space-y-8">
            {/* Shipping Address (physical only) */}
            {hasPhysical && (
              <div className="card p-6">
                <h2 className="font-display text-xl text-ivory-50 mb-4">Shipping Address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(['firstName','lastName'] as const).map(field => (
                    <div key={field}>
                      <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1.5">
                        {field === 'firstName' ? 'First Name' : 'Last Name'}
                      </label>
                      <input type="text" required className="input-field text-sm"
                        value={address[field]}
                        onChange={e => setAddress(a => ({ ...a, [field]: e.target.value }))} />
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1.5">Street Address</label>
                    <input type="text" required className="input-field text-sm" placeholder="123 Main Street"
                      value={address.street} onChange={e => setAddress(a => ({ ...a, street: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1.5">City</label>
                    <input type="text" required className="input-field text-sm"
                      value={address.city} onChange={e => setAddress(a => ({ ...a, city: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1.5">Province</label>
                    <select className="input-field text-sm" value={address.province}
                      onChange={e => setAddress(a => ({ ...a, province: e.target.value }))}>
                      {ZA_PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1.5">Postal Code</label>
                    <input type="text" required className="input-field text-sm" pattern="[0-9]{4}"
                      value={address.postalCode} onChange={e => setAddress(a => ({ ...a, postalCode: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block font-body text-xs text-ivory-300/60 uppercase tracking-wide mb-1.5">Country</label>
                    <input type="text" className="input-field text-sm bg-charcoal-700 cursor-not-allowed" value="South Africa" readOnly />
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method */}
            <div className="card p-6">
              <h2 className="font-display text-xl text-ivory-50 mb-4">Payment Method</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* PayFast */}
                <label className={`cursor-pointer border p-4 transition-all ${payMethod === 'payfast' ? 'border-gold-400 bg-gold-400/5' : 'border-charcoal-600 hover:border-charcoal-500'}`}>
                  <input type="radio" name="payment" value="payfast" checked={payMethod === 'payfast'}
                    onChange={() => setPayMethod('payfast')} className="sr-only" />
                  <div className="flex items-center gap-3">
                    <Building2 size={20} className={payMethod === 'payfast' ? 'text-gold-400' : 'text-ivory-300/40'} />
                    <div>
                      <p className="font-body text-sm font-semibold text-ivory-100">PayFast</p>
                      <p className="font-body text-[10px] text-ivory-300/50">SA Bank · EFT · Mobicred</p>
                    </div>
                  </div>
                </label>

                {/* Stripe */}
                <label className={`cursor-pointer border p-4 transition-all ${payMethod === 'stripe' ? 'border-gold-400 bg-gold-400/5' : 'border-charcoal-600 hover:border-charcoal-500'}`}>
                  <input type="radio" name="payment" value="stripe" checked={payMethod === 'stripe'}
                    onChange={() => setPayMethod('stripe')} className="sr-only" />
                  <div className="flex items-center gap-3">
                    <CreditCard size={20} className={payMethod === 'stripe' ? 'text-gold-400' : 'text-ivory-300/40'} />
                    <div>
                      <p className="font-body text-sm font-semibold text-ivory-100">Stripe</p>
                      <p className="font-body text-[10px] text-ivory-300/50">Visa · Mastercard · International</p>
                    </div>
                  </div>
                </label>
              </div>

              {payMethod === 'payfast' && (
                <p className="mt-4 font-body text-xs text-ivory-300/50 leading-relaxed">
                  You'll be redirected to PayFast's secure checkout. Supports SA bank transfers, EFT, credit cards, and Mobicred.
                </p>
              )}
              {payMethod === 'stripe' && (
                <p className="mt-4 font-body text-xs text-ivory-300/50 leading-relaxed">
                  Pay securely with your international credit or debit card via Stripe. Charged in ZAR.
                </p>
              )}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div>
            <div className="card p-6 sticky top-24">
              <h2 className="font-display text-xl text-ivory-50 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {cart.items.map(item => (
                  <div key={item.id} className="flex justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-body text-sm text-ivory-200 truncate">{item.product.name}</p>
                      <p className="font-body text-xs text-ivory-300/50">× {item.quantity}</p>
                    </div>
                    <span className="font-body text-sm text-ivory-100 whitespace-nowrap">
                      R {(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-charcoal-700 pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="font-body text-sm text-ivory-300/60">Total</span>
                  <span className="font-display text-xl text-gold-400">R {cartTotal.toFixed(2)}</span>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Processing…' : `Pay with ${payMethod === 'payfast' ? 'PayFast' : 'Stripe'}`}
              </button>
              <p className="font-body text-[10px] text-ivory-300/40 text-center mt-3">
                Secured with 256-bit SSL encryption
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
