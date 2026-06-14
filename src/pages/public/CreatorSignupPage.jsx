import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/api/auth.api';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';

export default function CreatorSignupPage() {
  const { login, clearError } = useAuth();
  const navigate = useNavigate();
  const [values,    setValues]    = useState({ username: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState(null);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError?.();
    setError(null);
    setIsLoading(true);
    try {
      await authApi.register({ email: values.email, password: values.password, role: 'CREATOR' });
      // Auto-login after register
      await login({ email: values.email, password: values.password });
    } catch (err) {
      setError(err?.message || 'Registration failed. Please try again.');
      setIsLoading(false);
    }
  };

  const isValid = values.email.trim() && values.password.length >= 8 && values.username.trim();

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-12">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: 'radial-gradient(50% 50% at 50% 30%, rgba(109,92,255,0.12) 0, transparent 70%)' }}
      />

      <div
        className="relative z-10 w-full max-w-md rounded-2xl p-8 space-y-6 animate-fade-up"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="text-center">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
            style={{ background: 'rgba(109,92,255,0.12)', color: 'var(--brand-400)' }}
          >
            ✦
          </div>
          <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
            Create creator account
          </h1>
          <p className="text-fg-muted text-sm mt-1.5">Join 12,000+ creators on CreConnect</p>
        </div>

        {error && (
          <div
            className="px-4 py-3 rounded-xl text-danger text-sm"
            style={{ background: 'rgba(240,68,95,0.08)', border: '1px solid rgba(240,68,95,0.2)' }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Username" name="username" value={values.username} onChange={handleChange} placeholder="@yourhandle" required />
          <Input label="Email"    name="email"    type="email" value={values.email} onChange={handleChange} placeholder="you@example.com" required />
          <Input label="Password" name="password" type="password" value={values.password} onChange={handleChange} placeholder="Min 8 characters" required />

          <Button type="submit" variant="primary" size="full" disabled={!isValid} isLoading={isLoading}>
            Create account →
          </Button>
        </form>

        <p className="text-center text-fg-muted text-sm">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="text-brand-400 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
