import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import type { Edition } from '../types/news';

interface PWAInstallButtonProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  edition: Edition;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  edition,
}) => {
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await onInstall();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#17171A] text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3412]"
      >
        <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>
          {isIOS
            ? edition === 'US'
              ? 'Install on iOS'
              : 'Pasang di iOS'
            : edition === 'US'
              ? 'Install App'
              : 'Pasang Aplikasi'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border border-stone-200 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#17171A] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-[#9A3412] dark:text-[#EA580C]" />
                <h3
                  id="pwa-guide-title"
                  className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100"
                >
                  {isIOS
                    ? edition === 'US'
                      ? 'Install on iPhone & iPad'
                      : 'Pasang di iPhone & iPad'
                    : edition === 'US'
                      ? 'Install WartaNusa PWA'
                      : 'Pasang Aplikasi WartaNusa'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={edition === 'US' ? 'Close' : 'Tutup'}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-700 dark:text-stone-300 list-decimal list-inside">
                <li>
                  {edition === 'US'
                    ? 'Tap the Share icon in the Safari toolbar.'
                    : 'Ketuk ikon Bagikan (Share) di bilah alat Safari.'}
                </li>
                <li>
                  {edition === 'US'
                    ? 'Scroll down and choose "Add to Home Screen".'
                    : 'Gulir ke bawah lalu pilih "Tambahkan ke Layar Utama" (Add to Home Screen).'}
                </li>
                <li>
                  {edition === 'US'
                    ? 'Tap "Add" in the top right corner.'
                    : 'Ketuk "Tambah" di sudut kanan atas.'}
                </li>
              </ol>
            ) : (
              <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                <p>
                  {edition === 'US'
                    ? 'WartaNusa supports offline reading and native app installation:'
                    : 'WartaNusa mendukung pembacaan offline dan pemasangan aplikasi mandiri:'}
                </p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li>
                    {edition === 'US'
                      ? 'Open this site in a standalone browser tab if currently inside a preview frame.'
                      : 'Buka situs ini di tab browser penuh apabila sedang berada di dalam bingkai pratinjau.'}
                  </li>
                  <li>
                    {edition === 'US'
                      ? 'Click the Install icon in the address bar or open browser menu → "Install WartaNusa".'
                      : 'Klik ikon Pasang di bilah alamat browser atau buka menu browser → "Pasang WartaNusa".'}
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-lg bg-[#1C1917] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#1C1917] text-sm font-medium hover:opacity-90 transition-opacity"
            >
              {edition === 'US' ? 'Got it' : 'Mengerti'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
