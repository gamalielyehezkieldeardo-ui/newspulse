import React from 'react';
import { ArrowUpRight, Bookmark, BookOpen } from 'lucide-react';
import type { Edition, NewsArticle } from '../types/news';
import { getEditorialVisual } from '../utils/editorialImages';
import { formatRelativeTime, getCategoryLabel } from '../utils/format';
import { EditorialImage } from './EditorialImage';

interface LeadStoryProps {
  article: NewsArticle;
  edition: Edition;
  isSaved: boolean;
  onOpenArticle: (article: NewsArticle) => void;
  onToggleSave: (article: NewsArticle) => void;
}

export const LeadStory: React.FC<LeadStoryProps> = ({
  article,
  edition,
  isSaved,
  onOpenArticle,
  onToggleSave,
}) => {
  const visual = getEditorialVisual(article.category, 0);
  const categoryLabel = getCategoryLabel(article.category, edition);
  const relativeTime = formatRelativeTime(article.isoDate, edition);

  return (
    <article className="py-8 border-b border-stone-200 dark:border-stone-800">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Dominant Editorial Visual */}
        <div className="lg:col-span-7 flex flex-col">
          <button
            type="button"
            onClick={() => onOpenArticle(article)}
            className="group relative block w-full overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 aspect-16/9 lg:aspect-auto lg:flex-1 lg:min-h-[360px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
          >
            <EditorialImage
              src={visual.src}
              alt={article.title}
              fallbackLabel={article.sourceName}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
            />
            <span className="absolute bottom-3 left-4 right-4 text-xs text-stone-200/95 font-sans tracking-wide">
              {edition === 'US' ? visual.captionEn : visual.captionId}
            </span>
          </button>
        </div>

        {/* Right: Dominant Headline & Multi-Source Context */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            {/* Zero-pill unboxed metadata kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-sans text-stone-500 dark:text-stone-400">
              <span className="font-semibold text-[#9A3412] dark:text-[#EA580C] uppercase tracking-wider">
                {edition === 'US' ? 'Lead Dispatch' : 'Laporan Utama'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{relativeTime}</span>
            </div>

            <h1 className="mt-3 font-serif font-semibold text-[clamp(1.75rem,3vw,2.65rem)] leading-[1.15] tracking-tight text-stone-900 dark:text-stone-50">
              <button
                type="button"
                onClick={() => onOpenArticle(article)}
                className="text-left hover:text-[#9A3412] dark:hover:text-[#EA580C] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
              >
                {article.title}
              </button>
            </h1>

            <p className="mt-4 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              {edition === 'US' ? 'Reported by' : 'Dilaporkan oleh'}{' '}
              <span className="font-semibold text-stone-800 dark:text-stone-200">
                {article.sourceName}
              </span>{' '}
              {edition === 'US'
                ? 'via Google News real-time syndication.'
                : 'melalui sindikasi berita langsung Google News.'}
            </p>

            {article.related.length > 0 && (
              <div className="mt-5 pt-4 border-t border-stone-200 dark:border-stone-800">
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2.5">
                  {edition === 'US' ? 'Related Coverage' : 'Liputan Terkait'}
                </p>
                <ul className="space-y-2">
                  {article.related.slice(0, 2).map((rel, idx) => (
                    <li key={idx} className="text-sm leading-snug">
                      <a
                        href={rel.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-stone-700 dark:text-stone-300 hover:text-[#9A3412] dark:hover:text-[#EA580C] transition-colors"
                      >
                        {rel.title}
                      </a>
                      <span className="ml-2 text-xs text-stone-500 dark:text-stone-400">
                        · {rel.source}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenArticle(article)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1C1917] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#1C1917] hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" strokeWidth={1.75} />
              <span>{edition === 'US' ? 'Read Summary' : 'Baca Ringkasan'}</span>
            </button>

            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap"
            >
              <span>{article.sourceName}</span>
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
            </a>

            <button
              type="button"
              onClick={() => onToggleSave(article)}
              aria-pressed={isSaved}
              aria-label={
                isSaved
                  ? edition === 'US'
                    ? 'Remove from saved'
                    : 'Hapus dari tersimpan'
                  : edition === 'US'
                    ? 'Save article'
                    : 'Simpan artikel'
              }
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border transition-colors ${
                isSaved
                  ? 'border-[#9A3412] dark:border-[#EA580C] text-[#9A3412] dark:text-[#EA580C] bg-[#9A3412]/10 dark:bg-[#EA580C]/15'
                  : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                strokeWidth={1.75}
                fill={isSaved ? 'currentColor' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
