import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Shield, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Button } from '../../components/common/Button';

export function AdminLoginPage() {
  const { adminLogin } = useAuth();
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
      await adminLogin({ email, password });
      addToast('Signed in to System Admin Portal', 'success');
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Admin authentication failed.');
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
          Back to Landing Page
        </Link>

        <div className="bg-white border border-zinc-200/90 rounded-2xl p-8 shadow-elevated">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F4F5] border border-zinc-200 text-[11px] font-semibold uppercase tracking-wider text-zinc-700 mb-5">
            <Shield className="w-3.5 h-3.5 text-zinc-900" />
            System Admin Portal
          </div>

          <h1 className="text-xl font-bold text-zinc-900">Platform Governance Login</h1>
          <p className="text-xs text-zinc-500 mt-1 mb-6">
            Restricted access for managing Groq AI controls, WhatsApp modes, verifications, and audit logs.
          </p>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@bizflow.ai"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Enter Admin Portal'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="mt-6 pt-5 border-t border-zinc-200/70 text-center text-xs text-zinc-500">
            Looking for your seller workspace?{' '}
            <Link to="/login" className="font-semibold text-zinc-900 hover:underline">
              Seller Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
