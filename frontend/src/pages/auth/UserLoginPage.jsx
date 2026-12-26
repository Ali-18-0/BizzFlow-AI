import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Button } from '../../components/common/Button';

export function UserLoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      addToast(`Welcome back, ${user.full_name}`, 'success');
      navigate(user.onboarding_completed ? '/app/dashboard' : '/onboarding');
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center items-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
        className="w-full max-w-md"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to BizFlow AI
        </Link>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-8 shadow-elevated">
          <div className="flex items-center gap-2.5 mb-6">
            <span className="w-8 h-8 rounded-xl bg-zinc-900 text-white text-sm font-bold flex items-center justify-center">
              B
            </span>
            <div>
              <h1 className="text-lg font-bold text-zinc-900 leading-tight">Seller Portal Login</h1>
              <p className="text-xs text-zinc-500">Sign in to manage your business operations</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:bg-white focus:border-zinc-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:bg-white focus:border-zinc-900 transition-colors"
              />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-200/70 flex items-center justify-between text-xs text-zinc-500">
            <span>
              New to BizFlow?{' '}
              <Link to="/register" className="font-semibold text-zinc-900 hover:underline">
                Create account
              </Link>
            </span>
            <Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-zinc-900">
              <Lock className="w-3 h-3" />
              Admin
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
