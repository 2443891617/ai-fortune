'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export default function Card({ children, className = '', onClick, hover = true }: CardProps) {
  return (
    <motion.div
      className={`
        relative bg-gradient-to-b from-[#1a1040]/90 to-[#0d0a2a]/95
        border border-purple-500/20 rounded-2xl p-6
        backdrop-blur-sm shadow-[0_0_30px_rgba(139,92,246,0.1)]
        ${hover ? 'cursor-pointer' : ''}
        ${className}
      `}
      whileHover={hover ? { scale: 1.02, borderColor: 'rgba(139,92,246,0.5)', boxShadow: '0 0 40px rgba(139,92,246,0.2)' } : {}}
      whileTap={hover ? { scale: 0.98 } : {}}
      onClick={onClick}
    >
      <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
      <div className="absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-purple-400/20 to-transparent" />
      {children}
    </motion.div>
  );
}

export function TarotCard({
  emoji,
  title,
  description,
  onClick,
  gradient,
}: {
  emoji: string;
  title: string;
  description: string;
  onClick: () => void;
  gradient: string;
}) {
  return (
    <motion.div
      className={`
        relative w-full max-w-sm p-8 rounded-2xl cursor-pointer
        border border-white/10 overflow-hidden
        ${gradient}
      `}
      whileHover={{ scale: 1.05, rotateY: 5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="text-7xl mb-6 text-center drop-shadow-lg">{emoji}</div>
      <h3 className="text-2xl font-bold text-white text-center mb-3">{title}</h3>
      <p className="text-white/70 text-center text-sm leading-relaxed">{description}</p>
      <div className="mt-6 flex justify-center">
        <span className="text-xs text-white/40 border border-white/20 rounded-full px-3 py-1">
          点击进入 →
        </span>
      </div>
    </motion.div>
  );
}
