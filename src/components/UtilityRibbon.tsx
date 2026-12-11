import React, { useState } from 'react';
import { Bookmark, Moon, RefreshCw, Search, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import type { CategoryId, Edition } from '../types/news';
import { CATEGORIES } from '../types/news';
import { formatEditorialToday } from '../utils/format';
import { PWAInstallButton } from './PWAInstallButton';

interface UtilityRibbonProps {
  edition: Edition;
  activeCategory: CategoryId | 'saved';
  searchQuery: string;
  savedCount: number;
  theme: ThemeMode;
  isLoading: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onChangeEdition: (ed: Edition) => void;
  onSelectCategory: (cat: CategoryId | 'saved') => void;
  onSearchSubmit: (query: string) => void;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onInstallPWA: () => Promise<boolean>;
}

export const UtilityRibbon: React.FC<UtilityRibbonProps> = ({
  edition,
  activeCategory,
  searchQuery,
  savedCount,
  theme,
  isLoading,
  isInstallable,
  isInstalled,
  isIOS,
  onChangeEdition,
  onSelectCategory,
  onSearchSubmit,
  onToggleTheme,
  onRefresh,
  onInstallPWA,
}) => {
  const [draftSearch, setDraftSearch] = useState(searchQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(draftSearch.trim());
  };

  const handleClearSearch = () => {
    setDraftSearch('');
    onSearchSubmit('');
  };

  return (
    <section
      aria-label={edition === 'US' ? 'Editorial controls and search' : 'Kontrol redaksi dan pencarian'}
      className="border-b border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-[#141417]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-3">
        {/* Row 1: Editorial Date, Edition Switch, Search, Theme & PWA Install */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs tabular-nums text-stone-500 dark:text-stone-400 whitespace-nowrap">
              {formatEditorialToday(edition)}
            </span>
            <span aria-hidden="true" className="text-stone-300 dark:text-stone-700 hidden sm:inline">
              ·
            </span>
            {/* Segmented Edition Control */}
            <div
              role="group"
              aria-label={edition === 'US' ? 'News edition' : 'Edisi berita'}
              className="inline-flex items-center p-0.5 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
            >
              <button
                type="button"
                onClick={() => onChangeEdition('ID')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  edition === 'ID'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                Indonesia
              </button>
              <button
                type="button"
                onClick={() => onChangeEdition('US')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  edition === 'US'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                Global
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            {/* Search Form */}
            <form onSubmit={handleSubmit} className="relative flex-1 sm:w-64 sm:flex-initial">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder={
                  edition === 'US' ? 'Search Google News...' : 'Cari di Google News...'
                }
                aria-label={edition === 'US' ? 'Search news' : 'Cari berita'}
                className="w-full min-h-[40px] pl-9 pr-8 py-1.5 text-sm rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-[#9A3412] dark:focus:border-[#EA580C] transition-colors"
              />
              {(draftSearch || searchQuery) && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label={edition === 'US' ? 'Clear search' : 'Hapus pencarian'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              aria-label={edition === 'US' ? 'Refresh news' : 'Muat ulang berita'}
              title={edition === 'US' ? 'Refresh feed' : 'Perbarui berita'}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
                strokeWidth={1.75}
              />
            </button>

            {/* Dark / Light Mode Switch */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? edition === 'US'
                    ? 'Switch to light mode'
                    : 'Beralih ke mode terang'
                  : edition === 'US'
                    ? 'Switch to dark mode'
                    : 'Beralih ke mode gelap'
              }
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.75} />
                  <span>{edition === 'US' ? 'Light' : 'Terang'}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-stone-700" strokeWidth={1.75} />
                  <span>{edition === 'US' ? 'Dark' : 'Gelap'}</span>
                </>
              )}
            </button>

            {/* In-App PWA Install Button */}
            <PWAInstallButton
              isInstallable={isInstallable}
              isInstalled={isInstalled}
              isIOS={isIOS}
              onInstall={onInstallPWA}
              edition={edition}
            />
          </div>
        </div>

        {/* Row 2: Full Horizontal Category Strip (for mobile access + extended desks + Saved) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id && !searchQuery;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-stone-900 dark:bg-stone-100 text-stone-50 dark:text-stone-900'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800/70'
                }`}
              >
                {edition === 'US' ? cat.labelEn : cat.labelId}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSelectCategory('saved')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeCategory === 'saved'
                ? 'bg-[#9A3412] dark:bg-[#EA580C] text-white'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800/70'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>
              {edition === 'US' ? 'Saved' : 'Tersimpan'}
              {savedCount > 0 ? ` (${savedCount})` : ''}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
