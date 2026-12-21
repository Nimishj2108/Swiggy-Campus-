import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, ShieldCheck, Tag, X } from 'lucide-react';
import { LastCallBox } from '../types';
import { SwiggyBuddy } from './SwiggyBuddy';
import { SafeFoodImage, VegIcon } from './SharedUI';

interface LastCallBuddyPopupProps {
  open: boolean;
  box: LastCallBox;
  onClose?: () => void;
  onReserve?: (box: LastCallBox) => void;
  inline?: boolean;
}

export const LastCallBuddyPopup: React.FC<LastCallBuddyPopupProps> = ({
  open,
  box,
  onClose,
  onReserve,
  inline = false,
}) => {
  const discountPct = Math.max(
    1,
    Math.round(((box.regularPriceRupees - box.lastCallPriceRupees) / Math.max(1, box.regularPriceRupees)) * 100)
  );
  const saveRupees = Math.max(0, box.regularPriceRupees - box.lastCallPriceRupees);

  const cardBody = (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className="relative w-full max-w-[360px] pt-11"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Animated Swiggy Buddy popping out above the card */}
      <motion.div
        initial={{ y: 26, rotate: -10, scale: 0.8 }}
        animate={{ y: 0, rotate: [0, -4, 4, 0], scale: 1 }}
        transition={{
          y: { type: 'spring', stiffness: 280, damping: 16, delay: 0.08 },
          rotate: { duration: 1.1, ease: 'easeInOut', delay: 0.15 },
        }}
        className="absolute top-0 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_12px_20px_rgba(252,128,25,0.45)]"
      >
        <SwiggyBuddy mood="jumping_out" size={82} showShadow={false} />
      </motion.div>

      <div className="relative rounded-[26px] bg-white text-[#161616] border-2 border-[#FC8019] shadow-[0_24px_60px_rgba(252,128,25,0.28)] overflow-hidden">
        {onClose && !inline && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center"
            aria-label="Close popup"
          >
            <X className="w-4 h-4 text-[#161616]" />
          </button>
        )}

        {/* Orange celebration header */}
        <div className="bg-gradient-to-br from-[#FFF1E5] via-[#FFF7EF] to-white pt-10 pb-3 px-4 text-center border-b border-[#FC8019]/20">
          <p className="text-[11px] font-extrabold text-[#FF5200]">
            Buddy found a Last-Call Bento!
          </p>
          <p className="text-[11.5px] text-[#686B78] mt-0.5">
            Good food saved · cooked today
          </p>
        </div>

        {/* Restaurant & Meal spotlight */}
        <div className="p-4 space-y-3">
          <div className="flex gap-3 items-center">
            <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-[#F2F2F5] border border-[#E9E9EB]">
              <SafeFoodImage src={box.image} alt={box.itemName} />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[11px] font-bold text-[#FC8019] truncate">
                {box.restaurantName}
              </p>
              <div className="flex items-start gap-1.5">
                <span className="mt-1 shrink-0">
                  <VegIcon isVeg={box.isVeg} />
                </span>
                <h3 className="font-display font-extrabold text-[14px] leading-snug text-[#161616]">
                  {box.itemName}
                </h3>
              </div>
              <p className="text-[10.5px] text-[#686B78] flex items-center gap-1 tabular-nums">
                <ShieldCheck className="w-3 h-3 text-[#1BA672] shrink-0" />
                Hygiene {box.hygieneRating} · {box.boxesLeft} boxes left
              </p>
            </div>
          </div>

          {/* Discount & Pricing highlight */}
          <div className="rounded-2xl bg-[#16181F] text-white p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] text-white/65">Last-Call Price (illustrative)</p>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-mono font-extrabold text-[22px] text-white leading-tight">
                  ₹{box.lastCallPriceRupees}
                </span>
                <span className="font-mono text-[13px] text-white/55 line-through">
                  ₹{box.regularPriceRupees}
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-[#FC8019] px-3 py-2 text-center shrink-0">
              <p className="font-mono font-extrabold text-[15px] leading-none tabular-nums">
                {discountPct}% OFF
              </p>
              <p className="text-[9.5px] font-bold text-white/90 mt-0.5 tabular-nums">
                Save ₹{saveRupees}
              </p>
            </div>
          </div>

          {/* Freshness & Eat-by row */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#4A5060] px-0.5">
            <span className="flex items-center gap-1 text-[#15803D]">
              <Tag className="w-3 h-3" /> Cooked today
            </span>
            <span className="flex items-center gap-1 tabular-nums">
              <Clock className="w-3 h-3 text-[#FC8019]" /> Eat by {box.eatBy}
            </span>
          </div>

          {onReserve && (
            <button
              type="button"
              disabled={box.boxesLeft <= 0}
              onClick={() => onReserve(box)}
              className="w-full h-11 rounded-xl bg-[#FC8019] hover:bg-[#E06D0D] disabled:bg-[#D1D5DB] text-white font-display font-extrabold text-[13px] transition-colors"
            >
              {box.boxesLeft > 0 ? `Reserve Box · ₹${box.lastCallPriceRupees}` : 'Sold out'}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );

  if (inline) {
    return <div className="flex justify-center w-full">{cardBody}</div>;
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[3px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Buddy Last-Call Bento spotlight"
        >
          {cardBody}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
