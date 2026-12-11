import React, { useEffect } from 'react';
import { ArrowUpRight, Bell, BellOff, Send, Trash2, X } from 'lucide-react';
import type { CategoryId, Edition, NotificationLogItem } from '../types/news';
import { CATEGORIES } from '../types/news';
import { formatRelativeTime } from '../utils/format';

interface NotificationDrawerProps {
  open: boolean;
  edition: Edition;
  permission: NotificationPermission | 'unsupported';
  enabled: boolean;
  alertCategory: CategoryId;
  isSubscribedVapid: boolean;
  isBusy: boolean;
  statusMessage: string | null;
  logs: NotificationLogItem[];
  onClose: () => void;
  onEnable: () => Promise<boolean>;
  onDisable: () => Promise<void>;
  onChangeCategory: (cat: CategoryId) => void;
  onSendTest: () => Promise<void>;
  onClearLogs: () => void;
}

const ALERT_TOPICS: CategoryId[] = [
  'headlines',
  'nation',
  'world',
  'business',
  'technology',
  'sports',
];

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  edition,
  permission,
  enabled,
  alertCategory,
  isSubscribedVapid,
  isBusy,
  statusMessage,
  logs,
  onClose,
  onEnable,
  onDisable,
  onChangeCategory,
  onSendTest,
  onClearLogs,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const permissionLabel =
    permission === 'granted'
      ? edition === 'US'
        ? 'Browser permission granted'
        : 'Izin browser diberikan'
      : permission === 'denied'
        ? edition === 'US'
          ? 'Blocked by browser'
          : 'Diblokir oleh browser'
        : permission === 'unsupported'
          ? edition === 'US'
            ? 'In-app notifications only'
            : 'Mode notifikasi dalam aplikasi'
          : edition === 'US'
            ? 'Not requested yet'
            : 'Belum diaktifkan';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FAF8F5] dark:bg-[#141417] border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[#9A3412] dark:text-[#EA580C]" />
            <h2
              id="notif-drawer-title"
              className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100"
            >
              {edition === 'US' ? 'Push Notifications' : 'Notifikasi Push'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={edition === 'US' ? 'Close' : 'Tutup'}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Status & Main Toggle */}
          <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A] space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  {enabled
                    ? edition === 'US'
                      ? 'Breaking News Alerts Active'
                      : 'Peringatan Berita Terkini Aktif'
                    : edition === 'US'
                      ? 'Breaking News Alerts Off'
                      : 'Peringatan Berita Nonaktif'}
                </p>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {permissionLabel}
                  {isSubscribedVapid ? ' · Web Push VAPID' : ''}
                </p>
              </div>

              <button
                type="button"
                disabled={isBusy}
                onClick={enabled ? onDisable : onEnable}
                className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  enabled
                    ? 'border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                    : 'bg-[#9A3412] dark:bg-[#EA580C] text-white hover:opacity-90'
                }`}
              >
                {enabled ? (
                  <span className="inline-flex items-center gap-1.5">
                    <BellOff className="w-3.5 h-3.5" />
                    {edition === 'US' ? 'Turn Off' : 'Nonaktifkan'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5" />
                    {edition === 'US' ? 'Enable' : 'Aktifkan'}
                  </span>
                )}
              </button>
            </div>

            {statusMessage && (
              <p className="text-xs text-stone-700 dark:text-stone-300 pt-3 border-t border-stone-200 dark:border-stone-800">
                {statusMessage}
              </p>
            )}
          </div>

          {/* Alert Topic Selector */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
              {edition === 'US' ? 'Subscribed Desk' : 'Kanal Berita Notifikasi'}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.filter((c) => ALERT_TOPICS.includes(c.id)).map((cat) => {
                const selected = alertCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onChangeCategory(cat.id)}
                    className={`min-h-[40px] px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors ${
                      selected
                        ? 'border-[#9A3412] dark:border-[#EA580C] bg-[#9A3412]/10 dark:bg-[#EA580C]/15 text-[#9A3412] dark:text-[#EA580C]'
                        : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A] text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    {edition === 'US' ? cat.labelEn : cat.labelId}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Test Push Trigger */}
          <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#17171A]">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              {edition === 'US' ? 'Send Live Test Push' : 'Kirim Uji Notifikasi'}
            </h3>
            <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              {edition === 'US'
                ? 'Dispatches the latest Google News headline for your selected desk via Web Push / Service Worker.'
                : 'Mengirim berita Google News paling baru pada kanal pilihan Anda melalui Web Push / Service Worker.'}
            </p>
            <button
              type="button"
              disabled={isBusy}
              onClick={onSendTest}
              className="mt-4 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#1C1917] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#1C1917] hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {edition === 'US' ? 'Send Test Notification' : 'Kirim Uji Notifikasi Sekarang'}
              </span>
            </button>
          </div>

          {/* Notification History */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {edition === 'US' ? 'Recent Alerts' : 'Riwayat Notifikasi'}
              </h3>
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={onClearLogs}
                  className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{edition === 'US' ? 'Clear' : 'Hapus'}</span>
                </button>
              )}
            </div>

            {logs.length === 0 ? (
              <p className="text-xs text-stone-500 dark:text-stone-400 py-4 border-t border-stone-200 dark:border-stone-800">
                {edition === 'US'
                  ? 'No push notifications received yet.'
                  : 'Belum ada notifikasi push yang diterima.'}
              </p>
            ) : (
              <div className="divide-y divide-stone-200 dark:divide-stone-800 border-t border-stone-200 dark:border-stone-800">
                {logs.map((item) => (
                  <div key={item.id} className="py-3.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <span className="font-medium text-[#9A3412] dark:text-[#EA580C]">
                        {item.title}
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        {formatRelativeTime(item.receivedAt, edition)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-stone-800 dark:text-stone-200 leading-snug">
                      {item.body}
                    </p>
                    {item.url.startsWith('http') && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
                      >
                        <span>{edition === 'US' ? 'Open story' : 'Buka berita'}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
