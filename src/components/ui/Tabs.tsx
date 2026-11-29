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
      <TabsPrimitive.List className="flex border-b border-rule overflow-x-auto no-scrollbar gap-1 sm:gap-2 relative touch-pan-x overscroll-x-contain pb-px">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TabsPrimitive.Trigger
              key={tab.id}
              value={tab.id}
              className="group relative pb-2.5 pt-1 px-3 sm:px-4 font-mono text-xs sm:text-sm font-medium text-ink-faint hover:text-ink transition-colors whitespace-nowrap data-[state=active]:text-accent data-[state=active]:font-semibold select-none focus-visible:outline-none"
            >
              <span className="relative z-10">{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="relative z-10 ml-1.5 px-1.5 py-0.2 text-[10px] rounded-xs bg-paper-sunk text-ink-soft group-data-[state=active]:bg-accent/10 group-data-[state=active]:text-accent border border-rule/60">
                  {tab.count}
                </span>
              )}
              {isActive && (
                <motion.div
                  layoutId="active-tab-indicator"
                  className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-accent z-20"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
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
