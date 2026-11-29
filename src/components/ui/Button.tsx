import React from 'react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'stamp';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-sans font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50 disabled:pointer-events-none active:translate-y-[1px] select-none';

    const variants = {
      primary:
        'bg-accent text-paper hover:bg-accent-hover shadow-paper border border-accent/40',
      secondary:
        'bg-paper-raised text-ink hover:bg-paper-sunk border border-rule hover:border-ink-faint shadow-paper',
      outline:
        'bg-transparent text-ink border border-rule hover:bg-paper-raised hover:border-ink-soft',
      ghost:
        'bg-transparent text-ink hover:bg-paper-sunk/60 hover:text-ink',
      danger:
        'bg-brick-bg text-brick hover:bg-brick hover:text-paper border border-brick-border',
      stamp:
        'stamp-mark text-accent border-accent hover:bg-accent/10 px-3 py-1 text-xs',
    };

    const sizes = {
      sm: 'text-xs px-2.5 py-1.5 rounded-sm min-h-[32px] gap-1.5',
      md: 'text-sm px-4 py-2 rounded min-h-[40px] gap-2',
      lg: 'text-base px-5 py-2.5 rounded-md min-h-[46px] gap-2.5',
      icon: 'h-9 w-9 p-0 rounded flex items-center justify-center',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
