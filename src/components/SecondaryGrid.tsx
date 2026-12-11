import React from 'react';
import { ArrowUpRight, Bookmark } from 'lucide-react';
import type { Edition, NewsArticle } from '../types/news';
import { getEditorialVisual } from '../utils/editorialImages';
import { formatRelativeTime, getCategoryLabel } from '../utils/format';
import { EditorialImage } from './EditorialImage';

interface SecondaryGridProps {
  articles: NewsArticle[];
  edition: Edition;
  savedIds: Set<string>;
  onOpenArticle: (article: NewsArticle) => void;
  onToggleSave: (article: NewsArticle) => void;
}

export const SecondaryGrid: React.FC<SecondaryGridProps> = ({
  articles,
  edition,
  savedIds,
  onOpenArticle,
  onToggleSave,
}) => {
  if (articles.length === 0) return null;

  return (
    <section
      aria-label={edition === 'US' ? 'Featured dispatches' : 'Berita pilihan'}
      className="py-8 border-b border-stone-200 dark:border-stone-800"
    >
      <div className="flex items-baseline justify-between mb-6">
        <h2 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
          {edition === 'US' ? 'Featured Dispatches' : 'Sorotan Pilihan'}
        </h2>
        <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-stone-400">
          {articles.length} {edition === 'US' ? 'stories' : 'artikel'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {articles.map((article, idx) => {
          const visual = getEditorialVisual(article.category, idx + 1);
          const isSaved = savedIds.has(article.id);
          const relativeTime = formatRelativeTime(article.isoDate, edition);
          const categoryLabel = getCategoryLabel(article.category, edition);

          return (
            <article key={article.id} className="flex flex-col justify-between group">
              <div>
                <button
                  type="button"
                  onClick={() => onOpenArticle(article)}
                  className="block w-full overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 aspect-4/3 mb-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
                >
                  <EditorialImage
                    src={visual.src}
                    alt={article.title}
                    fallbackLabel={article.sourceName}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Unboxed metadata */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                  <span className="font-medium text-stone-700 dark:text-stone-300">
                    {article.sourceName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{relativeTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{categoryLabel}</span>
                </div>

                <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-stone-900 dark:text-stone-100">
                  <button
                    type="button"
                    onClick={() => onOpenArticle(article)}
                    className="text-left hover:text-[#9A3412] dark:hover:text-[#EA580C] transition-colors"
                  >
                    {article.title}
                  </button>
                </h3>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-200/70 dark:border-stone-800/80 flex items-center justify-between gap-2">
                <a
                  href={article.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-[#9A3412] dark:hover:text-[#EA580C] transition-colors"
                >
                  <span>{edition === 'US' ? 'Open Source' : 'Buka Sumber'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => onToggleSave(article)}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? 'Hapus simpanan' : 'Simpan artikel'}
                  className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-md transition-colors ${
                    isSaved
                      ? 'text-[#9A3412] dark:text-[#EA580C]'
                      : 'text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
                  }`}
                >
                  <Bookmark
                    className="w-4 h-4"
                    strokeWidth={1.75}
                    fill={isSaved ? 'currentColor' : 'none'}
                  />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
