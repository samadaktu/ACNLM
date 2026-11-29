import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Book } from '../../types';
import { cn, getBookUrl } from '../../lib/utils';

interface BookSpineProps {
  book: Book;
  className?: string;
}

export const BookSpine: React.FC<BookSpineProps> = ({ book, className }) => {
  const [isHovered, setIsHovered] = useState(false);
  const isAvailable = book.available_copies > 0;

  // Derive stable physical characteristics from book id & subject
  const charCodeSum = book.title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  // Thickness variation: 40px, 46px, 52px, 58px, 64px
  const thicknesses = ['w-[40px]', 'w-[46px]', 'w-[52px]', 'w-[58px]', 'w-[64px]'];
  const thicknessClass = thicknesses[charCodeSum % thicknesses.length];

  // Height variation: 265px to 315px
  const heightPx = 265 + (charCodeSum % 50);

  // Binding style
  const getBindingStyle = (subj: string) => {
    switch (subj) {
      case 'Computer Science':
        return {
          bgGradient:
            'linear-gradient(90deg, #1c2622 0%, #2a3a34 25%, #24322d 70%, #16201c 100%)',
          ribColor: 'rgba(212, 175, 55, 0.45)',
          textColor: '#F5EBD7',
          accentColor: '#D4AF37',
          ribbonColor: '#7E2F23',
        };
      case 'Information Technology':
        return {
          bgGradient:
            'linear-gradient(90deg, #241c19 0%, #3a2e29 25%, #322622 70%, #1c1512 100%)',
          ribColor: 'rgba(224, 185, 120, 0.45)',
          textColor: '#F7EFE4',
          accentColor: '#E0B978',
          ribbonColor: '#2F5F61',
        };
      case 'Electronics & Comm':
        return {
          bgGradient:
            'linear-gradient(90deg, #16212d 0%, #223447 25%, #1d2d3e 70%, #111a24 100%)',
          ribColor: 'rgba(180, 205, 230, 0.4)',
          textColor: '#EBF2F9',
          accentColor: '#B4CDE6',
          ribbonColor: '#A9741A',
        };
      case 'Electrical Engineering':
        return {
          bgGradient:
            'linear-gradient(90deg, #2d1919 0%, #462626 25%, #3c2020 70%, #201111 100%)',
          ribColor: 'rgba(235, 190, 150, 0.4)',
          textColor: '#FCEFE8',
          accentColor: '#E4A882',
          ribbonColor: '#3F6B4A',
        };
      case 'Mechanical Engineering':
        return {
          bgGradient:
            'linear-gradient(90deg, #231c28 0%, #382c40 25%, #302537 70%, #19131d 100%)',
          ribColor: 'rgba(215, 195, 230, 0.4)',
          textColor: '#F5EDFA',
          accentColor: '#C4A8D8',
          ribbonColor: '#7E2F23',
        };
      case 'Civil Engineering':
        return {
          bgGradient:
            'linear-gradient(90deg, #26271f 0%, #3c3e31 25%, #33352a 70%, #1b1c16 100%)',
          ribColor: 'rgba(210, 215, 165, 0.45)',
          textColor: '#F6F7EE',
          accentColor: '#C8CD9E',
          ribbonColor: '#2F5F61',
        };
      case 'Mathematics':
      default:
        return {
          bgGradient:
            'linear-gradient(90deg, #1f2126 0%, #31353e 25%, #2a2d35 70%, #16181b 100%)',
          ribColor: 'rgba(220, 200, 160, 0.45)',
          textColor: '#F4EFE6',
          accentColor: '#D8C69D',
          ribbonColor: '#7E2F23',
        };
    }
  };

  const style = getBindingStyle(book.subject);

  const callParts = book.shelf_location.split('-');
  const callPrefix = callParts[0] || 'GEN';
  const callClass = callParts[1] || '00';
  const callNum = callParts[2] || '01';

  return (
    <Tooltip.Provider delayDuration={50}>
      <Tooltip.Root open={isHovered} onOpenChange={setIsHovered}>
        <Tooltip.Trigger asChild>
          <div
            className="relative inline-block shrink-0"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            <motion.div
              animate={
                isHovered
                  ? {
                      y: -22,
                      scale: 1.03,
                      zIndex: 35,
                      transition: { type: 'spring', stiffness: 450, damping: 25 },
                    }
                  : {
                      y: 0,
                      scale: 1,
                      zIndex: 1,
                      transition: { type: 'spring', stiffness: 500, damping: 30 },
                    }
              }
              whileTap={{ scale: 0.98 }}
              className="relative"
            >
              <Link
                to={getBookUrl(book)}
                style={{
                  height: `${heightPx}px`,
                  background: style.bgGradient,
                }}
                className={cn(
                  'relative rounded-t-[3px] flex flex-col justify-between py-2.5 px-1 cursor-pointer select-none',
                  'border-t border-r border-l border-white/10 shadow-[2px_0_5px_rgba(0,0,0,0.4),-1px_0_2px_rgba(0,0,0,0.2)] block',
                  isHovered && 'shadow-[0_20px_30px_rgba(0,0,0,0.7)]',
                  thicknessClass,
                  className
                )}
              >
                {/* Silk Bookmark Ribbon Peeking from Headcap */}
                <motion.div
                  style={{ backgroundColor: style.ribbonColor }}
                  animate={isHovered ? { height: 20, y: -2 } : { height: 16, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute -top-3 left-3 w-2 rounded-b-[2px] shadow-sm z-10 opacity-90"
                />

                {/* 3D Cylindrical Spine Reflection Overlay */}
                <div
                  className="absolute inset-0 pointer-events-none rounded-t-[3px]"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 12%, transparent 30%, transparent 75%, rgba(0,0,0,0.3) 90%, rgba(0,0,0,0.55) 100%)',
                  }}
                />

                {/* Top Spine Head & Raised Gilded Cord */}
                <div className="relative z-10 w-full pt-1 flex flex-col items-center">
                  <div
                    className="w-[88%] h-[2px] rounded-full my-0.5"
                    style={{ backgroundColor: style.ribColor }}
                  />
                  <div
                    className="w-[88%] h-[1px] rounded-full mb-1 opacity-70"
                    style={{ backgroundColor: style.ribColor }}
                  />
                  <span
                    className="font-mono text-[8px] uppercase tracking-wider block truncate max-w-full text-center"
                    style={{ color: style.accentColor }}
                  >
                    {book.category.split(' ')[0]}
                  </span>
                </div>

                {/* Middle Spine: Foil Stamped Title in Characterful Serif */}
                <div className="relative z-10 flex-1 flex items-center justify-center my-1 overflow-hidden px-0.5">
                  <p
                    className="font-serif text-[11px] font-bold tracking-wide whitespace-nowrap"
                    style={{
                      writingMode: 'vertical-rl',
                      transform: 'rotate(180deg)',
                      maxHeight: `${heightPx - 130}px`,
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      color: style.textColor,
                      textShadow: '0 1px 2px rgba(0,0,0,0.8), 0 0 1px rgba(0,0,0,0.5)',
                    }}
                  >
                    {book.title}
                  </p>
                </div>

                {/* Raised Center Spine Cord */}
                <div className="relative z-10 w-full my-1 flex flex-col items-center">
                  <div
                    className="w-[88%] h-[2px] rounded-full"
                    style={{ backgroundColor: style.ribColor }}
                  />
                </div>

                {/* Bottom Spine: Authentic Library Paper Call-Number Sticker */}
                <div className="relative z-10 w-full flex flex-col items-center pt-1">
                  <div className="w-[92%] bg-[#F8F5EC] text-[#1E1B18] border border-[#C8BEA8] rounded-[1.5px] px-0.5 py-1 shadow-sm flex flex-col items-center font-mono leading-none">
                    <span className="text-[7.5px] font-bold tracking-tight">{callPrefix}</span>
                    <span className="text-[7px] tracking-tight">{callClass}</span>
                    <span className="text-[6.5px] text-[#5A544A] tracking-tighter">{callNum}</span>

                    {/* Tiny barcode stripes */}
                    <div className="w-[80%] h-[3px] mt-0.5 flex gap-[1px] justify-center opacity-70 overflow-hidden">
                      <span className="w-[1px] h-full bg-black" />
                      <span className="w-[2px] h-full bg-black" />
                      <span className="w-[1px] h-full bg-black" />
                      <span className="w-[1.5px] h-full bg-black" />
                      <span className="w-[1px] h-full bg-black" />
                    </div>
                  </div>

                  {/* Status indicator dot */}
                  <div className="flex items-center gap-1 mt-1">
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full ring-1 ring-black/60 shadow-sm transition-colors',
                        isAvailable ? 'bg-[#3F6B4A] ring-[#BCD0BF]' : 'bg-[#4A5568] ring-[#CBD5E1]'
                      )}
                      title={isAvailable ? 'Copy available on shelf' : 'All copies currently checked out'}
                    />
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </Tooltip.Trigger>

        {/* Portal-rendered inspection card that floats freely outside any scroll container */}
        <Tooltip.Portal>
          <Tooltip.Content
            side="top"
            sideOffset={14}
            avoidCollisions={true}
            collisionPadding={16}
            className="z-50 w-72 bg-[#1D1A16] text-[#EDE6D8] border border-[#443D34] rounded-sm p-3.5 shadow-2xl pointer-events-none select-none animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-150"
          >
            <div className="flex items-center justify-between pb-1.5 border-b border-[#36322B] font-mono text-[10px] text-[#A8A193]">
              <span className="font-semibold tracking-wider">{book.shelf_location}</span>
              <span className={isAvailable ? 'text-[#6BA879] font-bold' : 'text-[#8A97A8]'}>
                {isAvailable ? `${book.available_copies} of ${book.total_copies} Avail` : 'All Issued'}
              </span>
            </div>
            <h5 className="font-serif text-sm font-bold text-[#F4EFE6] mt-1.5 leading-snug">
              {book.title}
            </h5>
            <p className="font-sans text-xs text-[#A8A193] italic mt-0.5">by {book.author}</p>
            <div className="mt-2.5 pt-1.5 border-t border-[#36322B] flex justify-between items-center text-[10px] font-mono text-[#D4AF37]">
              <span>{book.subject}</span>
              <span className="font-semibold">Click to Pull Volume →</span>
            </div>
            <Tooltip.Arrow className="fill-[#1D1A16]" width={12} height={6} />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
};
