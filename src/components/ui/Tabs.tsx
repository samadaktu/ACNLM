import React, { useState, useEffect } from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  defaultTab?: string;
  className?: string;
  onTabChange?: (tabId: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, defaultTab, className, onTabChange }) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  useEffect(() => {
    if (defaultTab && tabs.some((t) => t.id === defaultTab)) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab, tabs]);

  const handleValueChange = (val: string) => {
    setActiveTab(val);
    onTabChange?.(val);
  };

  return (
    <TabsPrimitive.Root
      value={activeTab}
      onValueChange={handleValueChange}
      className={cn('w-full', className)}
    >
      <TabsPrimitive.List className="flex md:flex-wrap items-center bg-paper-sunk/80 border border-rule rounded-sm p-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden gap-1.5 relative touch-pan-x overscroll-x-contain">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TabsPrimitive.Trigger
              key={tab.id}
              value={tab.id}
              className={cn(
                'group relative py-2 px-3 sm:px-3.5 rounded-xs font-mono text-xs sm:text-[13px] font-medium transition-all whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent flex items-center gap-2',
                isActive
                  ? 'text-accent font-semibold'
                  : 'text-ink-soft hover:text-ink hover:bg-paper/70'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="active-tab-pill"
                  className="absolute inset-0 bg-paper-raised border border-rule rounded-xs shadow-paper z-0"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'relative z-10 px-1.5 py-0.5 text-[10px] leading-none rounded-xs font-semibold transition-colors',
                    isActive
                      ? 'bg-accent text-paper'
                      : 'bg-paper text-ink-soft border border-rule'
                  )}
                >
                  {tab.count}
                </span>
              )}
            </TabsPrimitive.Trigger>
          );
        })}
      </TabsPrimitive.List>

      <AnimatePresence mode="wait">
        {tabs.map((tab) =>
          tab.id === activeTab ? (
            <TabsPrimitive.Content
              key={tab.id}
              value={tab.id}
              forceMount
              asChild
            >
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="pt-4 focus-visible:outline-none"
              >
                {tab.content}
              </motion.div>
            </TabsPrimitive.Content>
          ) : null
        )}
      </AnimatePresence>
    </TabsPrimitive.Root>
  );
};
