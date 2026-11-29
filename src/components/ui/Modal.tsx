import React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'md',
}) => {
  const maxWidths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[1px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-[50%] top-[50%] z-50 grid w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-h-[88vh] overflow-y-auto translate-x-[-50%] translate-y-[-50%] gap-4 bg-paper border border-rule p-4 sm:p-6 shadow-popover duration-200 rounded-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
            maxWidths[maxWidth]
          )}
        >
          <div className="flex flex-col space-y-1.5 pb-2 border-b border-rule-subtle pr-8">
            <DialogPrimitive.Title className="font-serif text-xl font-semibold text-ink">
              {title}
            </DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="font-sans text-xs text-ink-faint leading-relaxed">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>

          <div className="py-1">{children}</div>

          <DialogPrimitive.Close
            className="absolute right-4 top-4 rounded-xs p-1 text-ink-faint hover:text-ink hover:bg-paper-sunk focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
