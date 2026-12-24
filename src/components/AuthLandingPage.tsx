import React, { useState } from 'react';
import {
  Shield,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  AlertCircle,
  Eye,
  EyeOff,
  Sun,
  Moon,
} from 'lucide-react';
import { api } from '../services/api';
import { User } from '../types/sentinel';
import { Button } from './ui/Button';
import { useTheme } from './ui/ThemeContext';

interface AuthLandingPageProps {
  onSuccess: (user: User) => Promise<void> | void;
}

export const AuthLandingPage: React.FC<AuthLandingPageProps> = ({ onSuccess }) => {
  const { resolvedTheme, setMode } = useTheme();
  const [mode, setTabMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email: email.trim(), password });
        await onSuccess(res.user);
      } else {
        const res = await api.register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
        await onSuccess(res.user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({
        email: 'demo@sentinelai.internal',
        password: 'Sentinel@2026',
      });
      await onSuccess(res.user);
    } catch (err: any) {
      setError(err.message || 'Demo sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-bg text-ink flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar: Brand + Theme Toggle */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[12px] bg-accent/15 border border-accent/30 flex items-center justify-center text-accent">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[18px] font-bold tracking-tight text-ink block leading-none">
              Sentinel
            </span>
            <span className="text-[12px] text-ink-3 block mt-0.5 leading-none">
              Personal Safety
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle theme"
          className="min-w-[44px] min-h-[44px] rounded-full bg-surface border border-border flex items-center justify-center text-ink-2 hover:text-ink cursor-pointer"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Main Auth Card */}
      <div className="max-w-md w-full mx-auto my-6">
        <div className="mb-5 text-center sm:text-left">
          <h1 className="text-[26px] leading-[32px] font-bold text-ink tracking-tight">
            {mode === 'login' ? 'Welcome back' : 'Create your safety account'}
          </h1>
          <p className="text-[14px] leading-[20px] text-ink-2 mt-1">
            Sign in or register to access your safety dashboard, live commute tracking, contacts, and SOS alerts.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-[20px] p-5 sm:p-6 shadow-sm">
          {/* Login / Register Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-bg border border-border rounded-[12px] mb-5">
            <button
              type="button"
              onClick={() => {
                setTabMode('login');
                setError(null);
              }}
              className={`min-h-[44px] text-[14px] font-semibold rounded-[10px] transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setTabMode('register');
                setError(null);
              }}
              className={`min-h-[44px] text-[14px] font-semibold rounded-[10px] transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-accent text-white shadow-xs'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 mb-4 rounded-[12px] bg-risk-high/15 border border-risk-high/35 text-risk-high text-[13px] font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-[13px] font-semibold text-ink-2 mb-1.5">
                    Full name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-ink-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Kavya Patel"
                      className="w-full min-h-[48px] pl-10 pr-4 bg-bg border border-border rounded-[12px] text-[15px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-ink-2 mb-1.5">
                    Phone number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-ink-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full min-h-[48px] pl-10 pr-4 bg-bg border border-border rounded-[12px] text-[15px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[13px] font-semibold text-ink-2 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-ink-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[48px] pl-10 pr-4 bg-bg border border-border rounded-[12px] text-[15px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-ink-2 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-ink-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full min-h-[48px] pl-10 pr-11 bg-bg border border-border rounded-[12px] text-[15px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1.5 min-w-[36px] min-h-[36px] rounded-[8px] flex items-center justify-center text-ink-3 hover:text-ink cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={loading}
            >
              {loading
                ? mode === 'login'
                  ? 'Signing in…'
                  : 'Creating account…'
                : mode === 'login'
                ? 'Sign in'
                : 'Create account'}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              fullWidth
              disabled={loading}
              onClick={handleDemoLogin}
            >
              Try with demo account
            </Button>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <p className="max-w-md w-full mx-auto text-center text-[12px] text-ink-3 pb-2">
        Your emergency contacts and incident logs are isolated to your account.
      </p>
    </div>
  );
};
