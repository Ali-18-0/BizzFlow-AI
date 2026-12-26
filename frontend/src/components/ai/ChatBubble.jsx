import React from 'react';
import { motion } from 'framer-motion';
import { Bot, User, Headphones, Info } from 'lucide-react';

export function ChatBubble({ message }) {
  const isCustomer = message.sender_type === 'CUSTOMER';
  const isSystem = message.sender_type === 'SYSTEM';
  const isAI = message.sender_type === 'AI';

  if (isSystem) {
    return (
      <div className="flex justify-center my-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F4F5] border border-zinc-200/80 text-[11px] text-zinc-600">
          <Info className="w-3 h-3" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      className={`flex gap-2.5 ${isCustomer ? 'justify-start' : 'justify-end'}`}
    >
      {isCustomer && (
        <div className="w-7 h-7 rounded-full bg-[#F4F4F5] border border-zinc-200 flex items-center justify-center text-zinc-600 shrink-0 mt-0.5">
          <User className="w-3.5 h-3.5" />
        </div>
      )}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm border ${
          isCustomer
            ? 'bg-white border-zinc-200/90 text-zinc-900 rounded-tl-md shadow-subtle'
            : isAI
            ? 'bg-[#F4F4F5] border-zinc-200 text-zinc-900 rounded-tr-md'
            : 'bg-zinc-900 border-zinc-900 text-white rounded-tr-md'
        }`}
      >
        <div className="flex items-center gap-1.5 mb-1">
          {isAI && <Bot className="w-3 h-3 text-zinc-500" />}
          {!isCustomer && !isAI && <Headphones className="w-3 h-3 text-zinc-300" />}
          <span
            className={`text-[10px] font-semibold uppercase tracking-wider ${
              !isCustomer && !isAI ? 'text-zinc-300' : 'text-zinc-500'
            }`}
          >
            {isCustomer ? 'Customer' : isAI ? 'Groq AI Draft Assistant' : 'Human Agent'}
          </span>
        </div>
        <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>
    </motion.div>
  );
}
