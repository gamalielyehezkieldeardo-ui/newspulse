import React from 'react';
import type { Edition } from '../types/news';

interface FooterProps {
  edition: Edition;
  onChangeEdition: (ed: Edition) => void;
}

export const Footer: React.FC<FooterProps> = ({ edition, onChangeEdition }) => {
  return (
    <footer className="mt-12 border-t border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-[#121215]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
            WartaNusa
          </p>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            {edition === 'US'
              ? '© 2026 WartaNusa · News headlines syndicated via Google News RSS.'
              : '© 2026 WartaNusa · Indeks berita terkini melalui sindikasi Google News RSS.'}
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs text-stone-600 dark:text-stone-400">
          <button
            type="button"
            onClick={() => onChangeEdition('ID')}
            className={`hover:text-stone-900 dark:hover:text-stone-100 transition-colors ${
              edition === 'ID' ? 'font-semibold text-stone-900 dark:text-stone-100' : ''
            }`}
          >
            Edisi Indonesia
          </button>
          <button
            type="button"
            onClick={() => onChangeEdition('US')}
            className={`hover:text-stone-900 dark:hover:text-stone-100 transition-colors ${
              edition === 'US' ? 'font-semibold text-stone-900 dark:text-stone-100' : ''
            }`}
          >
            Global Edition
          </button>
        </div>
      </div>
    </footer>
  );
};
