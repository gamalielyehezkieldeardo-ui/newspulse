/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bell, Bookmark, RefreshCw, X } from 'lucide-react';
import { ArticleModal } from './components/ArticleModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LeadStory } from './components/LeadStory';
import { NotificationDrawer } from './components/NotificationDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SecondaryGrid } from './components/SecondaryGrid';
import { UtilityRibbon } from './components/UtilityRibbon';
import { WireArchive } from './components/WireArchive';
import { usePushNotifications } from './hooks/usePushNotifications';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useTheme } from './hooks/useTheme';
import type { CategoryId, Edition, NewsArticle, NewsFeedResult } from './types/news';
import { formatRelativeTime, getCategoryLabel } from './utils/format';

const SAVED_STORAGE_KEY = 'wartanusa-saved-articles';
const EDITION_STORAGE_KEY = 'wartanusa-edition';

function loadSavedArticles(): NewsArticle[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as NewsArticle[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadEdition(): Edition {
  try {
    const saved = localStorage.getItem(EDITION_STORAGE_KEY);
    return saved === 'US' ? 'US' : 'ID';
  } catch {
    return 'ID';
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { isInstallable, isInstalled, isIOS, swRegistration, install } = usePWAInstall();

  const [edition, setEdition] = useState<Edition>(loadEdition);
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'saved'>('headlines');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [channelTitle, setChannelTitle] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState<boolean>(false);
  const [savedArticles, setSavedArticles] = useState<NewsArticle[]>(loadSavedArticles);

  const push = usePushNotifications(swRegistration, edition);

  useEffect(() => {
    try {
      localStorage.setItem(EDITION_STORAGE_KEY, edition);
    } catch {
      // Ignore storage error
    }
  }, [edition]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedArticles));
    } catch {
      // Ignore storage error
    }
  }, [savedArticles]);

  const savedIds = useMemo(() => new Set(savedArticles.map((a) => a.id)), [savedArticles]);

  const fetchNewsFeed = useCallback(
    async (ed: Edition, cat: CategoryId, query: string, forceRefresh = false) => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams({
          edition: ed,
          category: cat,
        });
        if (query.trim()) params.set('q', query.trim());
        if (forceRefresh) params.set('refresh', '1');

        const res = await fetch(`/api/news?${params.toString()}`);
        if (!res.ok) {
          throw new Error(
            ed === 'US'
              ? 'Unable to load Google News feed right now.'
              : 'Gagal memuat siaran Google News saat ini.'
          );
        }
        const data = (await res.json()) as NewsFeedResult;
        setArticles(data.items || []);
        setChannelTitle(data.channelTitle || 'Google News');
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : ed === 'US'
              ? 'Network error while loading news.'
              : 'Terjadi gangguan jaringan saat memuat berita.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (activeCategory === 'saved') {
      setIsLoading(false);
      setErrorMsg(null);
      return;
    }
    fetchNewsFeed(edition, activeCategory, searchQuery);
  }, [activeCategory, edition, fetchNewsFeed, searchQuery]);

  const handleToggleSave = useCallback((article: NewsArticle) => {
    setSavedArticles((prev) => {
      const exists = prev.some((item) => item.id === article.id);
      if (exists) {
        return prev.filter((item) => item.id !== article.id);
      }
      return [article, ...prev];
    });
  }, []);

  const handleSelectCategory = (cat: CategoryId | 'saved') => {
    setSearchQuery('');
    setActiveCategory(cat);
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    if (activeCategory === 'saved' && q) {
      setActiveCategory('headlines');
    }
  };

  const handleResetHome = () => {
    setSearchQuery('');
    setActiveCategory('headlines');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const displayedArticles = activeCategory === 'saved' ? savedArticles : articles;
  const leadArticle = displayedArticles[0] || null;
  const secondaryArticles = displayedArticles.slice(1, 4);
  const wireArticles = displayedArticles.slice(4);

  const sectionHeading = searchQuery
    ? `${edition === 'US' ? 'Search results for' : 'Hasil pencarian'}: "${searchQuery}"`
    : getCategoryLabel(activeCategory, edition);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917] dark:bg-[#0E0E10] dark:text-[#F5F3EF] transition-colors">
      <Header
        activeCategory={activeCategory}
        edition={edition}
        notificationsEnabled={push.enabled}
        onSelectCategory={handleSelectCategory}
        onResetHome={handleResetHome}
        onOpenNotifications={() => setNotifDrawerOpen(true)}
      />

      <UtilityRibbon
        edition={edition}
        activeCategory={activeCategory}
        searchQuery={searchQuery}
        savedCount={savedArticles.length}
        theme={theme}
        isLoading={isLoading}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onChangeEdition={setEdition}
        onSelectCategory={handleSelectCategory}
        onSearchSubmit={handleSearchSubmit}
        onToggleTheme={toggleTheme}
        onRefresh={() => {
          if (activeCategory !== 'saved') {
            fetchNewsFeed(edition, activeCategory, searchQuery, true);
          }
        }}
        onInstallPWA={install}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Desk / Search Context Header */}
        <div className="pt-6 pb-2 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
              {sectionHeading}
            </span>
            {channelTitle && activeCategory !== 'saved' && (
              <span className="text-xs text-stone-500 dark:text-stone-400">
                · {channelTitle}
              </span>
            )}
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-medium text-[#9A3412] dark:text-[#EA580C] hover:underline"
            >
              {edition === 'US' ? 'Reset search' : 'Atur ulang pencarian'}
            </button>
          )}
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="py-12 space-y-8" aria-busy="true" aria-label="Loading news">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 aspect-16/9 rounded-lg bg-stone-200 dark:bg-stone-800/70 animate-pulse" />
              <div className="lg:col-span-5 space-y-4 py-2">
                <div className="h-3 w-40 rounded bg-stone-200 dark:bg-stone-800 animate-pulse" />
                <div className="h-8 w-full rounded bg-stone-200 dark:bg-stone-800 animate-pulse" />
                <div className="h-8 w-4/5 rounded bg-stone-200 dark:bg-stone-800 animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-stone-200 dark:bg-stone-800 animate-pulse" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-4/3 rounded-lg bg-stone-200 dark:bg-stone-800/70 animate-pulse" />
                  <div className="h-3 w-32 rounded bg-stone-200 dark:bg-stone-800 animate-pulse" />
                  <div className="h-6 w-full rounded bg-stone-200 dark:bg-stone-800 animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!isLoading && errorMsg && (
          <div className="my-12 p-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A] text-center max-w-lg mx-auto">
            <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
              {edition === 'US' ? 'Feed Temporarily Unavailable' : 'Siaran Berita Belum Tersedia'}
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{errorMsg}</p>
            <button
              type="button"
              onClick={() => {
                if (activeCategory !== 'saved') {
                  fetchNewsFeed(edition, activeCategory, searchQuery, true);
                }
              }}
              className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-lg bg-[#9A3412] dark:bg-[#EA580C] text-white hover:opacity-90 transition-opacity"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{edition === 'US' ? 'Try Again' : 'Coba Muat Ulang'}</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !errorMsg && displayedArticles.length === 0 && (
          <div className="my-12 p-10 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A] text-center max-w-lg mx-auto">
            <Bookmark className="w-7 h-7 mx-auto text-stone-400 mb-3" strokeWidth={1.5} />
            <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
              {activeCategory === 'saved'
                ? edition === 'US'
                  ? 'No Saved Articles Yet'
                  : 'Belum Ada Artikel Tersimpan'
                : edition === 'US'
                  ? 'No Matching Articles Found'
                  : 'Tidak Ada Berita Ditemukan'}
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              {activeCategory === 'saved'
                ? edition === 'US'
                  ? 'Bookmark articles from any section to keep them available here offline.'
                  : 'Tandai artikel dari kanal mana pun untuk menyimpannya di daftar bacaan offline Anda.'
                : edition === 'US'
                  ? 'Try another keyword or return to Top Stories.'
                  : 'Coba kata kunci lain atau kembali ke halaman berita terkini.'}
            </p>
            <button
              type="button"
              onClick={handleResetHome}
              className="mt-5 min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1C1917] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#1C1917] hover:opacity-90 transition-opacity"
            >
              {edition === 'US' ? 'Back to Top Stories' : 'Kembali ke Terkini'}
            </button>
          </div>
        )}

        {/* 3-Tier Editorial Broadsheet */}
        {!isLoading && !errorMsg && leadArticle && (
          <>
            <LeadStory
              article={leadArticle}
              edition={edition}
              isSaved={savedIds.has(leadArticle.id)}
              onOpenArticle={setSelectedArticle}
              onToggleSave={handleToggleSave}
            />

            <SecondaryGrid
              articles={secondaryArticles}
              edition={edition}
              savedIds={savedIds}
              onOpenArticle={setSelectedArticle}
              onToggleSave={handleToggleSave}
            />

            <WireArchive
              articles={wireArticles}
              edition={edition}
              savedIds={savedIds}
              savedCount={savedArticles.length}
              notificationsEnabled={push.enabled}
              onOpenArticle={setSelectedArticle}
              onToggleSave={handleToggleSave}
              onSearchTopic={handleSearchSubmit}
              onOpenSaved={() => handleSelectCategory('saved')}
              onOpenNotifications={() => setNotifDrawerOpen(true)}
            />
          </>
        )}
      </main>

      <Footer edition={edition} onChangeEdition={setEdition} />

      <ArticleModal
        article={selectedArticle}
        edition={edition}
        isSaved={selectedArticle ? savedIds.has(selectedArticle.id) : false}
        onClose={() => setSelectedArticle(null)}
        onToggleSave={handleToggleSave}
      />

      <NotificationDrawer
        open={notifDrawerOpen}
        edition={edition}
        permission={push.permission}
        enabled={push.enabled}
        alertCategory={push.alertCategory}
        isSubscribedVapid={push.isSubscribedVapid}
        isBusy={push.isBusy}
        statusMessage={push.statusMessage}
        logs={push.logs}
        onClose={() => setNotifDrawerOpen(false)}
        onEnable={push.enableNotifications}
        onDisable={push.disableNotifications}
        onChangeCategory={push.setAlertCategory}
        onSendTest={push.sendTestPush}
        onClearLogs={push.clearLogs}
      />

      {/* Live Push Notification In-App Toast */}
      {push.inAppToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1E1E22] p-4 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A3412] dark:text-[#EA580C]">
              <Bell className="w-3.5 h-3.5 shrink-0" />
              <span>{push.inAppToast.title}</span>
            </div>
            <button
              type="button"
              onClick={push.dismissToast}
              aria-label="Tutup notifikasi"
              className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-1.5 text-sm font-serif font-medium text-stone-900 dark:text-stone-100 leading-snug">
            {push.inAppToast.body}
          </p>
          <div className="mt-2.5 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <span className="font-mono tabular-nums">
              {formatRelativeTime(push.inAppToast.receivedAt, edition)}
            </span>
            {push.inAppToast.url.startsWith('http') && (
              <a
                href={push.inAppToast.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#9A3412] dark:text-[#EA580C] hover:underline"
              >
                <span>{edition === 'US' ? 'Open' : 'Baca'}</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}

      <OfflineIndicator edition={edition} />
    </div>
  );
}
