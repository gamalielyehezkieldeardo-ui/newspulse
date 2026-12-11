import React from 'react';
import { ArrowUpRight, Bell, Bookmark, ChevronRight } from 'lucide-react';
import type { Edition, NewsArticle } from '../types/news';
import { formatRelativeTime, getCategoryLabel } from '../utils/format';

interface WireArchiveProps {
  articles: NewsArticle[];
  edition: Edition;
  savedIds: Set<string>;
  savedCount: number;
  notificationsEnabled: boolean;
  onOpenArticle: (article: NewsArticle) => void;
  onToggleSave: (article: NewsArticle) => void;
  onSearchTopic: (topic: string) => void;
  onOpenSaved: () => void;
  onOpenNotifications: () => void;
}

const TOPICS_ID = [
  'Ekonomi Indonesia',
  'Kecerdasan Buatan',
  'Teknologi Finansial',
  'Energi Terbarukan',
  'Timnas Indonesia',
  'Pasar Modal IHSG',
];

const TOPICS_US = [
  'Artificial Intelligence',
  'Global Markets',
  'Semiconductors',
  'Climate Energy',
  'Space Exploration',
  'Cybersecurity',
];

export const WireArchive: React.FC<WireArchiveProps> = ({
  articles,
  edition,
  savedIds,
  savedCount,
  notificationsEnabled,
  onOpenArticle,
  onToggleSave,
  onSearchTopic,
  onOpenSaved,
  onOpenNotifications,
}) => {
  const trendingTopics = edition === 'US' ? TOPICS_US : TOPICS_ID;

  return (
    <section
      aria-label={edition === 'US' ? 'Latest wire and topics' : 'Kawat berita terbaru dan topik'}
      className="py-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left 8 Columns: Compact Editorial Wire Feed */}
        <div className="lg:col-span-8">
          <div className="flex items-baseline justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
            <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
              {edition === 'US' ? 'Latest Wire' : 'Berita Terbaru'}
            </h2>
            <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
              {articles.length} {edition === 'US' ? 'dispatches' : 'berita'}
            </span>
          </div>

          <div className="divide-y divide-stone-200 dark:divide-stone-800">
            {articles.map((article, index) => {
              const isSaved = savedIds.has(article.id);
              const relativeTime = formatRelativeTime(article.isoDate, edition);
              const categoryLabel = getCategoryLabel(article.category, edition);
              const orderNumber = String(index + 1).padStart(2, '0');

              return (
                <article key={article.id} className="py-5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <span className="font-mono text-xs tabular-nums text-stone-400 dark:text-stone-500 pt-1 shrink-0">
                      {orderNumber}.
                    </span>

                    <div className="min-w-0">
                      {/* Zero-pill metadata line */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                        <span className="font-medium text-stone-700 dark:text-stone-300">
                          {article.sourceName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{relativeTime}</span>
                        <span aria-hidden="true">·</span>
                        <span>{categoryLabel}</span>
                      </div>

                      <h3 className="mt-1.5 font-serif text-lg font-medium leading-snug text-stone-900 dark:text-stone-100">
                        <button
                          type="button"
                          onClick={() => onOpenArticle(article)}
                          className="text-left hover:text-[#9A3412] dark:hover:text-[#EA580C] transition-colors"
                        >
                          {article.title}
                        </button>
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenArticle(article)}
                          className="font-medium text-[#9A3412] dark:text-[#EA580C] hover:underline"
                        >
                          {edition === 'US' ? 'Quick Read' : 'Ringkasan'}
                        </button>
                        <a
                          href={article.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                        >
                          <span>{edition === 'US' ? 'Original Article' : 'Artikel Asli'}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSave(article)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? 'Hapus simpanan' : 'Simpan artikel'}
                    className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg transition-colors shrink-0 ${
                      isSaved
                        ? 'text-[#9A3412] dark:text-[#EA580C] bg-[#9A3412]/10 dark:bg-[#EA580C]/15'
                        : 'text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      strokeWidth={1.75}
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right 4 Columns: Editorial Margin Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Trending Search Topics */}
          <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A]">
            <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              {edition === 'US' ? 'Topics in Focus' : 'Topik Sorotan'}
            </h3>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              {edition === 'US'
                ? 'Search live Google News feeds by topic.'
                : 'Telusuri siaran langsung Google News berdasarkan topik pilihan.'}
            </p>

            <div className="mt-4 divide-y divide-stone-200 dark:divide-stone-800">
              {trendingTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => onSearchTopic(topic)}
                  className="w-full min-h-[44px] py-2.5 flex items-center justify-between text-sm font-medium text-stone-700 dark:text-stone-300 hover:text-[#9A3412] dark:hover:text-[#EA580C] transition-colors text-left"
                >
                  <span>{topic}</span>
                  <ChevronRight className="w-4 h-4 opacity-60 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Push Notifications Promo / Control Card */}
          <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A]">
            <div className="flex items-center gap-2.5 text-stone-900 dark:text-stone-100">
              <Bell className="w-4 h-4 text-[#9A3412] dark:text-[#EA580C]" />
              <h3 className="font-serif text-lg font-semibold">
                {edition === 'US' ? 'Breaking News Alerts' : 'Notifikasi Berita'}
              </h3>
            </div>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              {notificationsEnabled
                ? edition === 'US'
                  ? 'Push notifications are active. Manage alert topics or send a test alert.'
                  : 'Notifikasi push aktif. Atur kategori peringatan atau kirim uji notifikasi langsung.'
                : edition === 'US'
                  ? 'Receive instant push alerts when major Google News headlines break.'
                  : 'Terima notifikasi push instan setiap kali berita utama Google News terbit.'}
            </p>
            <button
              type="button"
              onClick={onOpenNotifications}
              className="mt-4 w-full min-h-[44px] px-4 py-2 text-sm font-medium rounded-lg bg-[#1C1917] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#1C1917] hover:opacity-90 transition-opacity"
            >
              {notificationsEnabled
                ? edition === 'US'
                  ? 'Manage Push Alerts'
                  : 'Kelola Notifikasi Push'
                : edition === 'US'
                  ? 'Enable Push Alerts'
                  : 'Aktifkan Notifikasi Push'}
            </button>
          </div>

          {/* Saved Library Card */}
          <div className="p-6 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A]">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                {edition === 'US' ? 'Reading List' : 'Daftar Bacaan'}
              </h3>
              <span className="font-mono text-sm tabular-nums font-medium text-[#9A3412] dark:text-[#EA580C]">
                {savedCount}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              {edition === 'US'
                ? 'Saved articles remain available on this device even when offline.'
                : 'Artikel yang Anda simpan tetap dapat diakses secara lokal saat offline.'}
            </p>
            <button
              type="button"
              onClick={onOpenSaved}
              className="mt-4 w-full min-h-[44px] px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              {edition === 'US' ? 'Open Reading List' : 'Buka Daftar Bacaan'}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
};
