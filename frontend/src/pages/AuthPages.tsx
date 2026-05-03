import { useState, useId } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Zap, AlertCircle } from 'lucide-react';

/* ── Shared accessible input component ── */
interface FieldProps {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  autoComplete?: string;
  hint?: string;
  toggleable?: boolean;
  show?: boolean;
  onToggle?: () => void;
}

function Field({
  id, label, type, value, onChange, placeholder,
  required, error, autoComplete, hint, toggleable, show, onToggle,
}: FieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="input-label">
        {label}
        {required && (
          <span aria-hidden="true" className="text-coral-400 ml-1" title="required">*</span>
        )}
      </label>

      {hint && (
        <p id={hintId} className="font-body text-xs text-snow-300/50 mb-2">{hint}</p>
      )}

      <div className="relative">
        <input
          id={id}
          type={toggleable ? (show ? 'text' : 'password') : type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={[hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined}
          className={`input-field ${toggleable ? 'pr-12' : ''}`}
        />
        {toggleable && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={show ? `Hide ${label}` : `Show ${label}`}
            className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-snow-300/40 hover:text-lime-400 transition-colors"
          >
            {show
              ? <EyeOff size={16} aria-hidden="true" />
              : <Eye size={16} aria-hidden="true" />
            }
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="input-error">
          <AlertCircle size={12} aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   LOGIN PAGE
══════════════════════════════════════ */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const formId = useId();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email) e.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="min-h-[80vh] flex items-center justify-center px-4 py-12 page-enter">
      <div className="w-full max-w-sm">

        {/* Header */}
        <div className="text-center mb-10">
          <Link to="/" aria-label="LUXE Store homepage" className="inline-flex items-center gap-2 justify-center mb-4">
            <Zap size={18} className="text-lime-400" aria-hidden="true" />
            <span className="font-display text-2xl font-bold text-snow-50 tracking-wider">LUXE</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-snow-50">Welcome Back</h1>
          <div className="accent-divider mx-auto mt-4" aria-hidden="true" />
          <p className="font-body text-sm text-snow-300/60 mt-3">Sign in to your account to continue</p>
        </div>

        <form
          id={formId}
          onSubmit={handleSubmit}
          noValidate
          aria-label="Sign in form"
          className="space-y-5"
        >
          <Field
            id={`${formId}-email`}
            label="Email address"
            type="email"
            value={form.email}
            onChange={v => setForm(f => ({ ...f, email: v }))}
            placeholder="you@example.com"
            required
            autoComplete="email"
            error={errors.email}
          />
          <Field
            id={`${formId}-password`}
            label="Password"
            type="password"
            value={form.password}
            onChange={v => setForm(f => ({ ...f, password: v }))}
            placeholder="Your password"
            required
            autoComplete="current-password"
            error={errors.password}
            toggleable
            show={showPw}
            onToggle={() => setShowPw(s => !s)}
          />

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="btn-primary w-full mt-2 rounded-lg"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-void-950/30 border-t-void-950 rounded-full animate-spin" aria-hidden="true" />
                Signing in…
              </>
            ) : 'Sign In'}
          </button>
        </form>

        <p className="text-center font-body text-sm text-snow-300/55 mt-7">
          No account?{' '}
          <Link to="/register" className="text-volt-400 hover:text-volt-300 font-semibold underline underline-offset-2">
            Create one free
          </Link>
        </p>
      </div>
    </main>
  );
}

/* ══════════════════════════════════════
   REGISTER PAGE
══════════════════════════════════════ */
export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const formId = useId();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email) e.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Include at least one uppercase letter';
    if (!form.confirm) e.confirm = 'Please confirm your password';
    else if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to LUXE.');
      navigate('/');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="min-h-[80vh] flex items-center justify-center px-4 py-12 page-enter">
      <div className="w-full max-w-sm">

        <div className="text-center mb-10">
          <Link to="/" aria-label="LUXE Store homepage" className="inline-flex items-center gap-2 justify-center mb-4">
            <Zap size={18} className="text-lime-400" aria-hidden="true" />
            <span className="font-display text-2xl font-bold text-snow-50 tracking-wider">LUXE</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-snow-50">Create Account</h1>
          <div className="accent-divider mx-auto mt-4" aria-hidden="true" />
          <p className="font-body text-sm text-snow-300/60 mt-3">Join thousands of happy customers</p>
        </div>

        <form
          id={formId}
          onSubmit={handleSubmit}
          noValidate
          aria-label="Create account form"
          className="space-y-5"
        >
          <Field
            id={`${formId}-name`}
            label="Full name"
            type="text"
            value={form.name}
            onChange={v => setForm(f => ({ ...f, name: v }))}
            placeholder="Your full name"
            required
            autoComplete="name"
            error={errors.name}
          />
          <Field
            id={`${formId}-email`}
            label="Email address"
            type="email"
            value={form.email}
            onChange={v => setForm(f => ({ ...f, email: v }))}
            placeholder="you@example.com"
            required
            autoComplete="email"
            error={errors.email}
          />
          <Field
            id={`${formId}-password`}
            label="Password"
            type="password"
            value={form.password}
            onChange={v => setForm(f => ({ ...f, password: v }))}
            placeholder="Minimum 8 characters"
            required
            autoComplete="new-password"
            hint="Must be at least 8 characters and include an uppercase letter"
            error={errors.password}
            toggleable
            show={showPw}
            onToggle={() => setShowPw(s => !s)}
          />
          <Field
            id={`${formId}-confirm`}
            label="Confirm password"
            type="password"
            value={form.confirm}
            onChange={v => setForm(f => ({ ...f, confirm: v }))}
            placeholder="Repeat your password"
            required
            autoComplete="new-password"
            error={errors.confirm}
          />

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="btn-primary w-full mt-2 rounded-lg"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-void-950/30 border-t-void-950 rounded-full animate-spin" aria-hidden="true" />
                Creating account…
              </>
            ) : 'Create Account'}
          </button>
        </form>

        <p className="text-center font-body text-sm text-snow-300/55 mt-7">
          Already have an account?{' '}
          <Link to="/login" className="text-volt-400 hover:text-volt-300 font-semibold underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
