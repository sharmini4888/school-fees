import { motion } from 'framer-motion';
import { ReactNode, MouseEvent } from 'react';
import { cn } from '../../lib/utils';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent) => void;
}

export function GlassCard({ children, className = '', onClick }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'p-6 rounded-2xl bg-white/80 backdrop-blur-lg border border-gray-200 shadow-xl',
        className
      )}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
