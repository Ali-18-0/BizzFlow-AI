import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useBusinessContext } from '../../hooks/useBusinessContext';
import { useToast } from '../../hooks/useToast';
import { businessService } from '../../services/businessService';
import { BUSINESS_CATEGORIES } from '../../utils/constants';
import { Button } from '../../components/common/Button';

export function OnboardingPage() {
  const { user, refreshUser } = useAuth();
  const { refreshBusiness } = useBusinessContext();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.business_name || '');
  const [selectedCategory, setSelectedCategory] = useState('Clothing');
  const [customCategory, setCustomCategory] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [currency, setCurrency] = useState('PKR');
  const [seedSample, setSeedSample] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalCategory =
      selectedCategory === 'Custom' ? customCategory.trim() || 'Custom' : selectedCategory;

    setSubmitting(true);
    try {
      await businessService.completeOnboarding({
        name: name.trim(),
        category: finalCategory,
        phone: phone.trim() || null,
        address: address.trim() || null,
        currency,
        seed_sample_catalog: seedSample,
      });
      await refreshUser();
      await refreshBusiness();
      addToast('Business setup complete! Welcome to BizFlow AI.', 'success');
      navigate('/app/dashboard');
    } catch (err) {
      addToast(err.message || 'Onboarding failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-2xl bg-white border border-zinc-200/80 rounded-2xl p-8 shadow-elevated"
      >
        <div className="mb-7">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F4F4F5] border border-zinc-200 text-[11px] font-semibold uppercase tracking-wider text-zinc-700">
            <Sparkles className="w-3 h-3" />
            Business Setup
          </span>
          <h1 className="text-2xl font-bold text-zinc-900 mt-3">Configure your workspace</h1>
          <p className="text-xs text-zinc-500 mt-1">
            Tell us about your business so BizFlow AI can tailor your catalog, currency, and order workflow.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Business Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Noor Apparel Studio"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              >
                <option value="PKR">PKR</option>
                <option value="USD">USD</option>
                <option value="AED">AED</option>
                <option value="GBP">GBP</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-2">
              Business Category (Pick a template or enter Custom)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUSINESS_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      active
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-[#FAFAFA] text-zinc-900 border-zinc-200/90 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{cat.label}</span>
                      {active && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <p className={`text-[11px] mt-1 ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                      {cat.hint}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedCategory === 'Custom' && (
              <input
                type="text"
                required
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter your custom business category (e.g. Handmade Cosmetics)"
                className="mt-3 w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Business Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">Business Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="City, Area / Street"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>
          </div>

          <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F4F4F5] border border-zinc-200/80 cursor-pointer">
            <input
              type="checkbox"
              checked={seedSample}
              onChange={(e) => setSeedSample(e.target.checked)}
              className="mt-0.5 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
            />
            <div>
              <p className="text-xs font-semibold text-zinc-900">
                Add starter sample products for this category
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Optional: pre-populates 2 editable products with variants so you can test orders immediately.
              </p>
            </div>
          </label>

          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={submitting}>
              {submitting ? 'Setting up workspace...' : 'Launch Seller Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
