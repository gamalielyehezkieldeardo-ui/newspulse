import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Bookmark, Check, Share2, X } from 'lucide-react';
import type { Edition, NewsArticle } from '../types/news';
import { getEditorialVisual } from '../utils/editorialImages';
import { formatFullDateTime, getCategoryLabel } from '../utils/format';
import { EditorialImage } from './EditorialImage';

interface ArticleModalProps {
  article: NewsArticle | null;
  edition: Edition;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (article: NewsArticle) => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  article,
  edition,
  isSaved,
  onClose,
  onToggleSave,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!article) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [article, onClose]);

  if (!article) return null;

  const visual = getEditorialVisual(article.category, 0);
  const categoryLabel = getCategoryLabel(article.category, edition);
  const fullTime = formatFullDateTime(article.isoDate, edition);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: `${article.title} — ${article.sourceName}`,
          url: article.link,
        });
        return;
      } catch {
        // User cancelled or share unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(article.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#141417] shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            <span className="font-semibold text-[#9A3412] dark:text-[#EA580C]">
              {article.sourceName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{categoryLabel}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={edition === 'US' ? 'Close article' : 'Tutup artikel'}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cover image */}
        <div className="aspect-16/9 w-full bg-stone-100 dark:bg-stone-900 overflow-hidden">
          <EditorialImage
            src={visual.src}
            alt={article.title}
            fallbackLabel={article.sourceName}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">
          <p className="font-mono text-xs tabular-nums text-stone-500 dark:text-stone-400">
            {fullTime}
          </p>

          <h2
            id="article-modal-title"
            className="mt-2 font-serif text-2xl sm:text-3xl font-semibold leading-tight text-stone-900 dark:text-stone-50"
          >
            {article.title}
          </h2>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-700 dark:text-stone-300">
            {edition === 'US'
              ? `This dispatch was indexed by Google News from ${article.sourceName}. Open the full publication below to read the complete reporting, photography, and primary quotes.`
              : `Berita ini disindikasikan melalui Google News dari redaksi ${article.sourceName}. Buka halaman penerbit asli di bawah untuk membaca laporan lengkap beserta dokumentasi terkait.`}
          </p>

          {article.related.length > 0 && (
            <div className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
                {edition === 'US' ? 'Other Outlets Covering This Story' : 'Sumber Liputan Lainnya'}
              </h3>
              <ul className="space-y-2.5">
                {article.related.map((rel, idx) => (
                  <li key={idx} className="text-sm">
                    <a
                      href={rel.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-stone-800 dark:text-stone-200 hover:text-[#9A3412] dark:hover:text-[#EA580C] underline-offset-2 hover:underline"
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

          {/* Action Row */}
          <div className="mt-8 pt-5 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(article)}
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors ${
                  isSaved
                    ? 'border-[#9A3412] dark:border-[#EA580C] text-[#9A3412] dark:text-[#EA580C] bg-[#9A3412]/10 dark:bg-[#EA580C]/15'
                    : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                <span>
                  {isSaved
                    ? edition === 'US'
                      ? 'Saved'
                      : 'Tersimpan'
                    : edition === 'US'
                      ? 'Save'
                      : 'Simpan'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{edition === 'US' ? 'Copied' : 'Tautan Disalin'}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>{edition === 'US' ? 'Share' : 'Bagikan'}</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium rounded-lg bg-[#9A3412] dark:bg-[#EA580C] text-white hover:opacity-90 transition-opacity"
            >
              <span>
                {edition === 'US'
                  ? `Read on ${article.sourceName}`
                  : `Baca di ${article.sourceName}`}
              </span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
