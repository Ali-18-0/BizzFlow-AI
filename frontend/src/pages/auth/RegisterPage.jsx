import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { Button } from '../../components/common/Button';

export function RegisterPage() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    business_name: '',
    email: '',
    password: '',
    confirm_password: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const update = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name,
        business_name: form.business_name,
        email: form.email,
        password: form.password,
      });
      addToast('Account created! Let us finish setting up your business.', 'success');
      navigate('/onboarding');
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
              <h1 className="text-lg font-bold text-zinc-900 leading-tight">Create Seller Account</h1>
              <p className="text-xs text-zinc-500">Launch your own isolated business workspace</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50/70 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => update('full_name', e.target.value)}
                placeholder="Ayesha Khan"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Business Name</label>
              <input
                type="text"
                required
                value={form.business_name}
                onChange={(e) => update('business_name', e.target.value)}
                placeholder="Noor Apparel Studio"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="owner@noorstudio.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  placeholder="Min 6 chars"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.confirm_password}
                  onChange={(e) => update('confirm_password', e.target.value)}
                  placeholder="Repeat password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
                />
              </div>
            </div>

            <Button type="submit" className="w-full mt-2" size="lg" disabled={submitting}>
              {submitting ? 'Creating workspace...' : 'Continue to Business Setup'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <p className="mt-6 pt-5 border-t border-zinc-200/70 text-center text-xs text-zinc-500">
            Already have a seller account?{' '}
            <Link to="/login" className="font-semibold text-zinc-900 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
