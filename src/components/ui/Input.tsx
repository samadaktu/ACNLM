import React from 'react';
import { cn } from '../../lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', label, error, hint, id, ...props }, ref) => {
    const generatedId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1">
        {label && (
          <div className="flex justify-between items-baseline">
            <label
              htmlFor={generatedId}
              className="block text-xs font-mono font-medium text-ink-soft uppercase tracking-wider"
            >
              {label}
            </label>
            {hint && <span className="text-[11px] text-ink-faint font-sans">{hint}</span>}
          </div>
        )}
        <input
          ref={ref}
          id={generatedId}
          type={type}
          className={cn(
            'w-full bg-paper-sunk text-ink placeholder:text-ink-faint text-sm px-3 py-2 rounded-sm border border-rule transition-colors focus:border-accent focus:bg-paper-raised focus:outline-none min-h-[40px]',
            error && 'border-brick focus:border-brick',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-sans text-brick mt-0.5">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, rows = 3, ...props }, ref) => {
    const generatedId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1">
        {label && (
          <div className="flex justify-between items-baseline">
            <label
              htmlFor={generatedId}
              className="block text-xs font-mono font-medium text-ink-soft uppercase tracking-wider"
            >
              {label}
            </label>
            {hint && <span className="text-[11px] text-ink-faint font-sans">{hint}</span>}
          </div>
        )}
        <textarea
          ref={ref}
          id={generatedId}
          rows={rows}
          className={cn(
            'w-full bg-paper-sunk text-ink placeholder:text-ink-faint text-sm p-3 rounded-sm border border-rule transition-colors focus:border-accent focus:bg-paper-raised focus:outline-none resize-y',
            error && 'border-brick focus:border-brick',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs font-sans text-brick mt-0.5">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
