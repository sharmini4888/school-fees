import { motion } from 'framer-motion';
import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/utils';

interface AnimatedInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onAnimationStart' | 'onDrag' | 'onDragEnd' | 'onDragStart'> {
  label?: string;
  error?: string;
}

export const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(
  ({ label, error, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
          </label>
        )}
        <motion.input
          ref={ref}
          whileFocus={{ scale: 1.01 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'w-full px-4 py-3 rounded-xl border-2 transition-colors',
            'focus:outline-none focus:ring-2 focus:ring-purple-500/20',
            error
              ? 'border-red-500 focus:border-red-500'
              : 'border-gray-200 focus:border-purple-500',
            className
          )}
          {...props}
        />
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      </div>
    );
  }
);

AnimatedInput.displayName = 'AnimatedInput';
