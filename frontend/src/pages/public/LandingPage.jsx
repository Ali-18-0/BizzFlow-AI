import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Layers,
  Boxes,
  FileText,
  Lock,
  MessageSquare,
} from 'lucide-react';
import { Button } from '../../components/common/Button';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Shared Groq AI Drafts',
    description:
      'Extracts structured order proposals from customer messages. Backend + DB always validate prices and stock—never blind automation.',
  },
  {
    icon: Boxes,
    title: 'Transactional Stock Safety',
    description:
      'Drafts never deduct stock. Inventory commits atomically only after customer confirmation and seller approval.',
  },
  {
    icon: Layers,
    title: 'Strict Tenant Isolation',
    description:
      'Create any business category during onboarding. Every product, order, customer, and invoice is isolated by business ID.',
  },
  {
    icon: MessageSquare,
    title: 'Human Handover Built In',
    description:
      'Pause AI replies on any conversation with one click, respond manually, or return control whenever you are ready.',
  },
  {
    icon: FileText,
    title: 'PDF Invoices & Audit Trails',
    description:
      'Immutable price snapshots, order status timelines, mandatory inventory adjustment reasons, and instant ReportLab PDFs.',
  },
  {
    icon: ShieldCheck,
    title: 'Central Admin Governance',
    description:
      'System Admin controls global Groq AI access, WhatsApp webhook modes, seller verification queues, and full audit logs.',
  },
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Create Your Business', desc: 'Sign up and set up your category, currency, and starter catalog in under a minute.' },
  { step: '02', title: 'Capture Orders Safely', desc: 'Enter orders manually or test customer messages with the shared Groq AI draft extractor.' },
  { step: '03', title: 'Confirm & Fulfill', desc: 'Approve customer-confirmed orders to commit stock atomically, track delivery, and export PDF invoices.' },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827] relative overflow-hidden">
      {/* Subtle layered ambient white depth shapes (NO heavy blue) */}
      <motion.div
        aria-hidden
        animate={{ y: [0, -14, 0], x: [0, 8, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-white border border-zinc-200/50 blur-2xl opacity-90"
      />
      <motion.div
        aria-hidden
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute top-48 -right-24 w-96 h-96 rounded-full bg-[#F4F4F5] blur-3xl opacity-80"
      />

      {/* Sticky Frosted White Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 text-white text-xs font-bold flex items-center justify-center">
              B
            </span>
            <span className="text-sm font-bold tracking-tight text-zinc-900">BizFlow AI</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/admin/login">
              <Button variant="ghost" size="sm" className="text-zinc-500">
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin Portal</span>
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="sm">
                Login
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm">
                Sign Up
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-6xl mx-auto px-5 pt-20 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-zinc-200/90 shadow-subtle mb-6"
        >
          <span className="text-xs font-medium text-zinc-700">
            Multi-Business Operations Platform — WhatsApp Integration Supported
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-900 max-w-3xl mx-auto leading-[1.08]"
        >
          Calm, reliable order operations with{' '}
          <span className="underline decoration-zinc-300 decoration-2 underline-offset-8">
            human-safe AI
          </span>
          .
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}
          className="mt-6 text-base sm:text-lg text-zinc-600 max-w-2xl mx-auto leading-relaxed"
        >
          BizFlow AI helps any business manage catalogs, stock ledgers, customers, orders, and PDF
          invoices in one clean workspace—with an admin-governed Groq AI assistant that proposes
          drafts without ever risking inventory accuracy.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <Link to="/register">
            <Button size="lg">
              Start Your Business Setup
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="secondary" size="lg">
              Seller Login
            </Button>
          </Link>
        </motion.div>

        {/* Transparency Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.25 }}
          className="mt-10 max-w-2xl mx-auto bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-subtle text-left flex flex-col sm:flex-row sm:items-center gap-3"
        >
          <div className="w-8 h-8 rounded-xl bg-[#F4F4F5] border border-zinc-200 flex items-center justify-center shrink-0 text-zinc-700">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <p className="text-xs text-zinc-600 leading-relaxed">
            <span className="font-semibold text-zinc-900">Transparency & Safe Defaults:</span> Live
            WhatsApp webhooks start <span className="font-semibold">DISABLED</span> for every
            seller, and the shared Groq AI agent starts <span className="font-semibold">DISABLED</span>{' '}
            until configured and enabled in the Admin Portal. Manual orders and dashboards work 100%
            independently.
          </p>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-6xl mx-auto px-5 py-16 border-t border-zinc-200/70">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Platform Architecture
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 mt-1">
            Built for real daily operations
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle hover:shadow-elevated transition-shadow"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F4F4F5] border border-zinc-200/70 flex items-center justify-center text-zinc-800 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-zinc-900">{feat.title}</h3>
                <p className="text-xs text-zinc-600 mt-2 leading-relaxed">{feat.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Workflow Steps */}
      <section className="max-w-6xl mx-auto px-5 py-16 border-t border-zinc-200/70">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            How It Works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 mt-1">
            From onboarding to invoice in three steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WORKFLOW_STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
              className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle"
            >
              <span className="text-xs font-bold tracking-widest text-zinc-400 tabular-nums">
                STEP {item.step}
              </span>
              <h3 className="text-base font-semibold text-zinc-900 mt-2">{item.title}</h3>
              <p className="text-xs text-zinc-600 mt-2 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded bg-zinc-900 text-white text-[10px] font-bold flex items-center justify-center">
              B
            </span>
            <span className="font-semibold text-zinc-900">BizFlow AI</span>
            <span>— Multi-tenant Operations MVP</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-zinc-900">
              Seller Login
            </Link>
            <Link to="/register" className="hover:text-zinc-900">
              Sign Up
            </Link>
            <Link to="/admin/login" className="hover:text-zinc-900">
              Admin Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
