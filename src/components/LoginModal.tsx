import React, { useState } from 'react';
import {
  X,
  Shield,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api } from '../services/api';
import { User } from '../types/sentinel';
import { Button } from './ui/Button';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const resetFields = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setError(null);
  };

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
        onSuccess(res.user);
        resetFields();
        onClose();
      } else {
        const res = await api.register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
        onSuccess(res.user);
        resetFields();
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUseDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({
        email: 'demo@sentinelai.internal',
        password: 'Sentinel@2026',
      });
      onSuccess(res.user);
      resetFields();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Sign in' : 'Create account'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative w-full max-w-md bg-raised border border-border rounded-[24px] shadow-2xl p-6 sm:p-7 my-auto">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in"
          className="absolute top-4 right-4 min-w-[40px] min-h-[40px] text-ink-3 hover:text-ink rounded-full hover:bg-surface flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5 pr-8">
          <div className="w-11 h-11 rounded-[12px] bg-accent/15 border border-accent/30 flex items-center justify-center text-accent shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[20px] leading-[26px] font-bold text-ink tracking-tight">
              {mode === 'login' ? 'Sign in to Sentinel' : 'Create account'}
            </h2>
            <p className="text-[13px] text-ink-3">
              Keep your contacts, commutes, and history private
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-bg border border-border rounded-[12px] mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`min-h-[40px] text-[14px] font-semibold rounded-[10px] transition-colors cursor-pointer ${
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
              setMode('register');
              setError(null);
            }}
            className={`min-h-[40px] text-[14px] font-semibold rounded-[10px] transition-colors cursor-pointer ${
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

        {/* Form */}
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
            onClick={handleUseDemo}
          >
            Continue with demo account
          </Button>
        </div>
      </div>
    </div>
  );
};
