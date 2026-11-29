import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '../../lib/utils';

interface StampProps extends HTMLMotionProps<'span'> {
  variant?: 'moss' | 'slate' | 'ochre' | 'brick' | 'teal' | 'accent' | 'plum';
  rotate?: boolean;
}

export const Stamp: React.FC<StampProps> = ({
  variant = 'accent',
  rotate = true,
  className,
  children,
  ...props
}) => {
  const colorMap = {
    moss: 'text-moss border-moss/80 bg-moss/5',
    slate: 'text-slateStatus border-slateStatus/80 bg-slateStatus/5',
    ochre: 'text-ochre border-ochre/80 bg-ochre/5',
    brick: 'text-brick border-brick/80 bg-brick/5',
    teal: 'text-tealStatus border-tealStatus/80 bg-tealStatus/5',
    accent: 'text-accent border-accent/80 bg-accent/5',
    plum: 'text-plum border-plum/80 bg-plum/5',
  };

  return (
    <motion.span
      initial={{ scale: 1.18, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.06, rotate: 0, transition: { duration: 0.15 } }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className={cn(
        'font-mono font-bold tracking-wider text-[11px] px-2.5 py-0.5 border-[1.5px] rounded-xs select-none uppercase inline-flex items-center justify-center cursor-default',
        rotate && 'transform -rotate-2',
        colorMap[variant],
        className
      )}
      {...props}
    >
      {children}
    </motion.span>
  );
};
