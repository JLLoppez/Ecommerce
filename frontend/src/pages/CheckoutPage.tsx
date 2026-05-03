import { useState, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import api from '../api/client';
import toast from 'react-hot-toast';

type Step = 'details' | 'payment' | 'confirm';
type PayMethod = 'PAYFAST' | 'STRIPE';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const formId = useId();

  const [step, setStep] = useState<Step>('details');
  const [loading, setLoading] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>('PAYFAST');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [details, setDetails] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', postalCode: '', country: 'ZA',
  });

  const validateDetails = () => {
    const e: Record<string, string> = {};
    if (!details.firstName.trim()) e.firstName = 'First name is required';
    if (!details.lastName.trim())  e.lastName  = 'Last name is required';
    if (!details.email.trim())     e.email     = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) e.email = 'Enter a valid email address';
    if (!details.address.trim())   e.address   = 'Street address is required';
    if (!details.city.trim())      e.city      = 'City is required';
    if (!details.postalCode.trim()) e.postalCode = 'Postal code is required';
    return e;
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateDetails();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ productId: i.product.id, quantity: i.quantity })),
        shippingDetails: details,
        paymentMethod: payMethod,
      });

      if (payMethod === 'PAYFAST') {
        // Redirect to PayFast
        window.location.href = data.paymentUrl;
      } else {
        // TODO: Complete Stripe Elements integration
        // The Stripe client-secret is in data.clientSecret
        // See: https://stripe.com/docs/payments/accept-a-payment
        toast.error('Stripe integration in progress — please use PayFast for now');
        setLoading(false);
        return;
      }

      await clearCart();
      setStep('confirm');
    } catch {
      toast.error('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && step !== 'confirm') {
    return (
      <main id="main-content" className="max-w-2xl mx-auto px-4 py-20 text-center page-enter">
        <ShoppingBag size={48} className="text-void-600 mx-auto mb-5" aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-snow-50 mb-3">Your cart is empty</h1>
        <p className="font-body text-sm text-snow-300/55 mb-8">Add some items before checking out.</p>
        <a href="/products" className="btn-primary">Browse Products</a>
      </main>
    );
  }

  return (
    <main id="main-content" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 page-enter">

      {/* Progress indicator */}
      <nav aria-label="Checkout progress" className="mb-12">
        <ol className="flex items-center gap-0" role="list">
          {(['details', 'payment', 'confirm'] as Step[]).map((s, i, arr) => {
            const done    = arr.indexOf(step) > i;
            const current = step === s;
            const labels  = { details: 'Shipping Details', payment: 'Payment', confirm: 'Confirmation' };
            return (
              <li key={s} className="flex items-center flex-1" role="listitem">
                <div className="flex flex-col items-center gap-2">
                  <div
                    aria-current={current ? 'step' : undefined}
                    aria-label={`${labels[s]}${done ? ' (completed)' : current ? ' (current)' : ''}`}
                    className={`w-9 h-9 flex items-center justify-center font-mono text-sm font-bold transition-all duration-300 ${
                      done    ? 'bg-lime-400 text-void-950' :
                      current ? 'bg-volt-500 text-white ring-4 ring-volt-500/30' :
                                'bg-void-800 text-snow-300/40 border border-void-600'
                    }`}
                  >
                    {done ? <CheckCircle size={16} aria-hidden="true" /> : i + 1}
                  </div>
                  <span className={`font-body text-xs uppercase tracking-wider hidden sm:block ${current ? 'text-volt-300' : done ? 'text-lime-400' : 'text-snow-300/40'}`}>
                    {labels[s]}
                  </span>
                </div>
                {i < arr.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`flex-1 h-0.5 mx-3 mb-5 transition-colors duration-300 ${done ? 'bg-lime-400' : 'bg-void-700'}`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

        {/* LEFT: Form area */}
        <div className="lg:col-span-2">

          {/* ── STEP 1: DETAILS ── */}
          {step === 'details' && (
            <section aria-labelledby="details-heading">
              <h1 id="details-heading" className="font-display text-2xl font-bold text-snow-50 mb-8">
                Shipping Details
              </h1>
              <form
                id={`${formId}-details`}
                onSubmit={handleDetailsSubmit}
                noValidate
                aria-label="Shipping details form"
                className="space-y-5"
              >
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'firstName', label: 'First name', auto: 'given-name' },
                    { key: 'lastName',  label: 'Last name',  auto: 'family-name' },
                  ].map(({ key, label, auto }) => (
                    <div key={key}>
                      <label htmlFor={`${formId}-${key}`} className="input-label">{label} <span aria-hidden="true" className="text-coral-400">*</span></label>
                      <input
                        id={`${formId}-${key}`}
                        type="text"
                        value={details[key as keyof typeof details]}
                        onChange={e => setDetails(d => ({ ...d, [key]: e.target.value }))}
                        autoComplete={auto}
                        required
                        aria-required="true"
                        aria-invalid={!!errors[key]}
                        aria-describedby={errors[key] ? `${formId}-${key}-err` : undefined}
                        className="input-field"
                      />
                      {errors[key] && <p id={`${formId}-${key}-err`} role="alert" className="input-error"><AlertCircle size={12} aria-hidden="true" />{errors[key]}</p>}
                    </div>
                  ))}
                </div>

                {[
                  { key: 'email',   label: 'Email address', type: 'email', auto: 'email' },
                  { key: 'phone',   label: 'Phone number',  type: 'tel',   auto: 'tel', optional: true },
                  { key: 'address', label: 'Street address', type: 'text', auto: 'street-address' },
                ].map(({ key, label, type, auto, optional }) => (
                  <div key={key}>
                    <label htmlFor={`${formId}-${key}`} className="input-label">
                      {label} {!optional && <span aria-hidden="true" className="text-coral-400">*</span>}
                      {optional && <span className="text-snow-300/40 normal-case ml-1">(optional)</span>}
                    </label>
                    <input
                      id={`${formId}-${key}`}
                      type={type}
                      value={details[key as keyof typeof details]}
                      onChange={e => setDetails(d => ({ ...d, [key]: e.target.value }))}
                      autoComplete={auto}
                      required={!optional}
                      aria-required={!optional}
                      aria-invalid={!!errors[key]}
                      aria-describedby={errors[key] ? `${formId}-${key}-err` : undefined}
                      className="input-field"
                    />
                    {errors[key] && <p id={`${formId}-${key}-err`} role="alert" className="input-error"><AlertCircle size={12} aria-hidden="true" />{errors[key]}</p>}
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'city',       label: 'City',        auto: 'address-level2' },
                    { key: 'postalCode', label: 'Postal code', auto: 'postal-code' },
                  ].map(({ key, label, auto }) => (
                    <div key={key}>
                      <label htmlFor={`${formId}-${key}`} className="input-label">{label} <span aria-hidden="true" className="text-coral-400">*</span></label>
                      <input
                        id={`${formId}-${key}`}
                        type="text"
                        value={details[key as keyof typeof details]}
                        onChange={e => setDetails(d => ({ ...d, [key]: e.target.value }))}
                        autoComplete={auto}
                        required
                        aria-required="true"
                        aria-invalid={!!errors[key]}
                        className="input-field"
                      />
                      {errors[key] && <p role="alert" className="input-error"><AlertCircle size={12} aria-hidden="true" />{errors[key]}</p>}
                    </div>
                  ))}
                </div>

                <button type="submit" className="btn-primary w-full mt-4">
                  Continue to Payment
                </button>
              </form>
            </section>
          )}

          {/* ── STEP 2: PAYMENT ── */}
          {step === 'payment' && (
            <section aria-labelledby="payment-heading">
              <h2 id="payment-heading" className="font-display text-2xl font-bold text-snow-50 mb-8">
                Payment Method
              </h2>
              <fieldset>
                <legend className="input-label mb-4">Choose how to pay</legend>
                <div className="flex flex-col gap-3" role="group">
                  {([
                    { val: 'PAYFAST', label: 'PayFast', desc: 'South African payment gateway — cards, EFT & more' },
                    { val: 'STRIPE',  label: 'Stripe',  desc: 'International credit & debit cards' },
                  ] as { val: PayMethod; label: string; desc: string }[]).map(({ val, label, desc }) => (
                    <label
                      key={val}
                      htmlFor={`pay-${val}`}
                      className={`flex items-center gap-4 p-5 border-2 cursor-pointer transition-all duration-200 ${
                        payMethod === val
                          ? 'border-volt-500 bg-volt-500/10'
                          : 'border-void-700 bg-void-800 hover:border-void-600'
                      }`}
                    >
                      <input
                        id={`pay-${val}`}
                        type="radio"
                        name="paymentMethod"
                        value={val}
                        checked={payMethod === val}
                        onChange={() => setPayMethod(val)}
                        className="accent-lime-400 w-5 h-5"
                        aria-describedby={`pay-${val}-desc`}
                      />
                      <div>
                        <p className="font-body font-semibold text-snow-100">{label}</p>
                        <p id={`pay-${val}-desc`} className="font-body text-xs text-snow-300/55 mt-0.5">{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep('details')} className="btn-secondary flex-1">
                  ← Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  aria-busy={loading}
                  className="btn-primary flex-1"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-void-950/30 border-t-void-950 rounded-full animate-spin" aria-hidden="true" />
                      Processing…
                    </>
                  ) : (
                    <>
                      <Lock size={14} aria-hidden="true" />
                      Place Order
                    </>
                  )}
                </button>
              </div>
            </section>
          )}

          {/* ── STEP 3: CONFIRM ── */}
          {step === 'confirm' && (
            <section aria-labelledby="confirm-heading" className="text-center py-10">
              <div className="w-16 h-16 bg-lime-400/15 border border-lime-400/40 flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={32} className="text-lime-400" aria-hidden="true" />
              </div>
              <h2 id="confirm-heading" className="font-display text-3xl font-bold text-snow-50">Order Placed!</h2>
              <p className="font-body text-sm text-snow-300/60 mt-3 max-w-sm mx-auto leading-relaxed">
                Thank you for your order. You'll receive a confirmation email at{' '}
                <strong className="text-snow-200">{details.email}</strong> shortly.
              </p>
              <div className="flex gap-4 justify-center mt-10">
                <a href="/orders" className="btn-secondary">View My Orders</a>
                <a href="/products" className="btn-primary">Continue Shopping</a>
              </div>
            </section>
          )}
        </div>

        {/* RIGHT: Order summary */}
        {step !== 'confirm' && (
          <aside aria-label="Order summary" className="lg:sticky lg:top-24 h-fit">
            <div className="bg-void-800 border border-void-700 p-6 rounded-xl">
              <h2 className="font-display text-lg font-bold text-snow-50 mb-6">
                Order Summary
              </h2>
              <ul className="divide-y divide-void-700 mb-6" aria-label="Items in your order">
                {items.map(item => (
                  <li key={item.id} className="flex justify-between items-start py-3 gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-body text-sm text-snow-100 font-medium leading-snug line-clamp-2">{item.product.name}</p>
                      <p className="font-mono text-xs text-snow-300/50 mt-1">× {item.quantity}</p>
                    </div>
                    <span className="font-mono text-sm text-lime-400 flex-shrink-0">
                      R {(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-void-700 pt-4 flex justify-between items-center">
                <span className="font-body text-sm text-snow-300/60">Total</span>
                <span className="font-display text-2xl font-bold text-lime-400">R {total.toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-2 mt-4 text-snow-300/40">
                <Lock size={11} aria-hidden="true" />
                <span className="font-mono text-[10px]">Secured checkout</span>
              </div>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
