import React from 'react';
import { Disc3, ShoppingBasket, Utensils, UtensilsCrossed } from 'lucide-react';
import { ScreenId } from '../types';
import { audioEngine } from '../lib/audio';

export type EcosystemTab = 'food' | 'instamart' | 'dineout' | 'scenes';

interface SwiggyTopTabsProps {
  active: EcosystemTab;
  theme: 'food' | 'instamart' | 'scenes' | 'dineout';
  onSelect: (tab: EcosystemTab, screen: ScreenId) => void;
  instamartEtaLabel?: string;
}

const TABS: Array<{
  id: EcosystemTab;
  label: string;
  screen: ScreenId;
  badge?: string;
  iconBg: string;
  iconColor: string;
}> = [
  {
    id: 'food',
    label: 'Food',
    screen: 'swiggy-home',
    iconBg: 'bg-gradient-to-br from-[#F59E0B] to-[#DC2626]',
    iconColor: 'text-white',
  },
  {
    id: 'instamart',
    label: 'Instamart',
    screen: 'instamart',
    badge: '16 mins',
    iconBg: 'bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8]',
    iconColor: 'text-white',
  },
  {
    id: 'dineout',
    label: 'Dineout',
    screen: 'beyond-gate',
    iconBg: 'bg-gradient-to-br from-[#10B981] to-[#047857]',
    iconColor: 'text-white',
  },
  {
    id: 'scenes',
    label: 'Scenes',
    screen: 'scenes',
    iconBg: 'bg-gradient-to-br from-[#EC4899] to-[#7C3AED]',
    iconColor: 'text-white',
  },
];

export const SwiggyTopTabs: React.FC<SwiggyTopTabsProps> = ({
  active,
  theme,
  onSelect,
  instamartEtaLabel = '16 mins',
}) => {
  const isDark = theme === 'food' || theme === 'scenes';

  const getTabSurface = (isActive: boolean) => {
    if (theme === 'food') {
      return isActive
        ? 'bg-gradient-to-b from-[#1A5E31] to-[#0C3F1E] text-white border-white/25 shadow-[0_-4px_14px_rgba(0,0,0,0.22)]'
        : 'bg-black/35 text-white/75 border-white/10 hover:bg-black/45';
    }
    if (theme === 'scenes') {
      return isActive
        ? 'bg-gradient-to-b from-[#231B32] to-[#100D16] text-white border-[#EC4899]/40 shadow-[0_-4px_16px_rgba(236,72,153,0.18)]'
        : 'bg-white/6 text-white/70 border-white/10 hover:bg-white/10';
    }
    if (theme === 'instamart') {
      return isActive
        ? 'bg-white text-[#161616] border-[#F4C2CE] shadow-[0_-4px_12px_rgba(225,29,72,0.08)]'
        : 'bg-[#FBE7EC]/75 text-[#686B78] border-[#F5D6DF]/70 hover:bg-white/60';
    }
    return isActive
      ? 'bg-[#FFF5EC] text-[#161616] border-[#FC8019]/50 shadow-xs'
      : 'bg-[#F2F2F5] text-[#686B78] border-[#E9E9EB] hover:bg-[#EAECEF]';
  };

  return (
    <div className="grid grid-cols-4 gap-1.5 pt-1" role="tablist" aria-label="Swiggy services">
      {TABS.map((t) => {
        const isActive = t.id === active;
        const Icon =
          t.id === 'food'
            ? UtensilsCrossed
            : t.id === 'instamart'
            ? ShoppingBasket
            : t.id === 'dineout'
            ? Utensils
            : Disc3;

        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => {
              audioEngine.play('tap');
              onSelect(t.id, t.screen);
            }}
            className={`relative rounded-t-[18px] rounded-b-[10px] border px-1 pt-2 pb-1.5 flex flex-col items-center justify-end transition-all active:scale-[0.97] ${getTabSurface(
              isActive
            )} ${isActive ? '-translate-y-0.5' : ''}`}
          >
            <div className="relative mb-1">
              <span
                className={`w-9 h-9 rounded-xl ${t.iconBg} ${t.iconColor} flex items-center justify-center shadow-sm ${
                  isActive ? 'scale-105' : 'opacity-90'
                } transition-transform`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </span>
              {t.id === 'instamart' && !isActive && (
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1px] rounded-[5px] bg-[#2563EB] text-white text-[8px] font-extrabold whitespace-nowrap leading-tight shadow-xs">
                  {instamartEtaLabel}
                </span>
              )}
            </div>
            <span
              className={`text-[10.5px] leading-tight truncate max-w-full ${
                isActive ? 'font-extrabold' : 'font-semibold'
              } ${isDark && isActive ? 'text-white' : ''}`}
            >
              {t.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
