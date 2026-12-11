import React from 'react';
import { Bell } from 'lucide-react';
import type { CategoryId, Edition } from '../types/news';
import { CATEGORIES } from '../types/news';

interface HeaderProps {
  activeCategory: CategoryId | 'saved';
  edition: Edition;
  notificationsEnabled: boolean;
  onSelectCategory: (cat: CategoryId) => void;
  onResetHome: () => void;
  onOpenNotifications: () => void;
}

const PRIMARY_NAV_IDS: CategoryId[] = ['headlines', 'nation', 'world', 'business', 'technology'];

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  edition,
  notificationsEnabled,
  onSelectCategory,
  onResetHome,
  onOpenNotifications,
}) => {
  const navItems = CATEGORIES.filter((c) => PRIMARY_NAV_IDS.includes(c.id));

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 dark:border-stone-800 bg-[#FAF8F5]/95 dark:bg-[#0E0E10]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onResetHome}
          className="font-serif text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50 whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412]"
        >
          WartaNusa
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label={edition === 'US' ? 'Primary news categories' : 'Kategori berita utama'}
          className="hidden md:flex items-center gap-6 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeCategory === item.id;
            const label = edition === 'US' ? item.labelEn : item.labelId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCategory(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9A3412] ${
                  isActive
                    ? 'text-[#9A3412] dark:text-[#EA580C]'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#9A3412] dark:bg-[#EA580C]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenNotifications}
            className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412] ${
              notificationsEnabled
                ? 'bg-[#9A3412] dark:bg-[#EA580C] text-white hover:opacity-90'
                : 'bg-[#1C1917] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#1C1917] hover:opacity-90'
            }`}
          >
            <Bell className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>
              {notificationsEnabled
                ? edition === 'US'
                  ? 'Alerts On'
                  : 'Notifikasi Aktif'
                : edition === 'US'
                  ? 'Notifications'
                  : 'Notifikasi'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
