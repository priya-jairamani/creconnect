import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { authApi } from '@/api/auth.api';

export default function ForgotPasswordPage() {
  const [email,     setEmail]     = useState('');
  const [otp,       setOtp]       = useState('');
  const [sent,      setSent]      = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState(null);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await authApi.sendOtp({ email, purpose: 'password-reset' });
      setSent(true);
    } catch (err) {
      setError(err?.message || 'Failed to send verification code');
    }
    setIsLoading(false);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await authApi.verifyOtp({ email, otp, purpose: 'password-reset' });
      navigate(ROUTES.RESET_PASSWORD, { state: { email } });
    } catch (err) {
      setError(err?.message || 'Invalid verification code');
    }
    setIsLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-12">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: 'radial-gradient(50% 50% at 50% 30%, rgba(109,92,255,0.1) 0, transparent 70%)' }}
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
            🔐
          </div>
          <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
            {sent ? 'Check your email' : 'Forgot password?'}
          </h1>
          <p className="text-fg-muted text-sm mt-1.5">
            {sent
              ? `We sent a 6-digit OTP to ${email}`
              : "We'll send a verification code to your email."}
          </p>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-xl text-sm text-danger" style={{ background: 'rgba(240,68,95,0.08)', border: '1px solid rgba(240,68,95,0.2)' }}>
            ⚠ {error}
          </div>
        )}

        {!sent ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <Input
              label="Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Button type="submit" variant="primary" size="full" disabled={!email.trim()} isLoading={isLoading}>
              Send verification code
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-fg block mb-2">Verification code</label>
              <Input
                name="otp"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                required
              />
            </div>
            <Button type="submit" variant="primary" size="full" disabled={otp.length < 6} isLoading={isLoading}>
              Verify & continue →
            </Button>
            <button
              type="button"
              onClick={() => { setSent(false); setError(null); }}
              className="w-full text-center text-fg-muted text-sm hover:text-fg transition-colors"
            >
              ← Back to email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
