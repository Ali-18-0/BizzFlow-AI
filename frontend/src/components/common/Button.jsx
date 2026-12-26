import React from 'react';
import { motion } from 'framer-motion';

const VARIANTS = {
  primary: 'bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-900 shadow-subtle',
  secondary: 'bg-white text-zinc-900 hover:bg-zinc-50 border border-zinc-200/90 shadow-subtle',
  subtle: 'bg-[#F4F4F5] text-zinc-800 hover:bg-zinc-200/70 border border-transparent',
  danger: 'bg-white text-rose-700 hover:bg-rose-50 border border-rose-200',
  ghost: 'bg-transparent text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 border border-transparent',
};

const SIZES = {
  xs: 'px-2.5 py-1.5 text-xs',
  sm: 'px-3 py-1.5 text-xs font-medium',
  md: 'px-4 py-2 text-sm font-medium',
  lg: 'px-5 py-2.5 text-sm font-semibold',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...rest
}) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.98 }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
