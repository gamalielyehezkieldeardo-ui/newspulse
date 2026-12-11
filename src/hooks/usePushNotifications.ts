import { useCallback, useEffect, useRef, useState } from 'react';
import type { CategoryId, Edition, NewsArticle, NotificationLogItem } from '../types/news';

const PREFS_KEY = 'wartanusa-push-prefs';
const LOG_KEY = 'wartanusa-push-log';

interface StoredPushPrefs {
  enabled: boolean;
  category: CategoryId;
  lastSeenId: string | null;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function loadPrefs(): StoredPushPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPushPrefs>;
      return {
        enabled: Boolean(parsed.enabled),
        category: parsed.category || 'headlines',
        lastSeenId: parsed.lastSeenId || null,
      };
    }
  } catch {
    // Ignore storage error
  }
  return { enabled: false, category: 'headlines', lastSeenId: null };
}

function loadLog(): NotificationLogItem[] {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NotificationLogItem[];
      if (Array.isArray(parsed)) return parsed.slice(0, 15);
    }
  } catch {
    // Ignore storage error
  }
  return [];
}

export function usePushNotifications(
  swRegistration: ServiceWorkerRegistration | null,
  edition: Edition
) {
  const initial = loadPrefs();
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [enabled, setEnabled] = useState<boolean>(initial.enabled);
  const [alertCategory, setAlertCategory] = useState<CategoryId>(initial.category);
  const [isSubscribedVapid, setIsSubscribedVapid] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [logs, setLogs] = useState<NotificationLogItem[]>(loadLog);
  const [inAppToast, setInAppToast] = useState<NotificationLogItem | null>(null);
  const lastSeenIdRef = useRef<string | null>(initial.lastSeenId);
  const endpointRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          enabled,
          category: alertCategory,
          lastSeenId: lastSeenIdRef.current,
        })
      );
    } catch {
      // Ignore storage error
    }
  }, [enabled, alertCategory]);

  const appendLog = useCallback((entry: NotificationLogItem) => {
    setLogs((prev) => {
      const next = [entry, ...prev].slice(0, 15);
      try {
        localStorage.setItem(LOG_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    setInAppToast(entry);
  }, []);

  useEffect(() => {
    if (!inAppToast) return;
    const timer = setTimeout(() => setInAppToast(null), 6500);
    return () => clearTimeout(timer);
  }, [inAppToast]);

  const showClientNotification = useCallback(
    async (
      title: string,
      body: string,
      url: string,
      mode: NotificationLogItem['mode'] = 'sw-local'
    ) => {
      const logItem: NotificationLogItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        body,
        url,
        receivedAt: new Date().toISOString(),
        mode,
      };
      appendLog(logItem);

      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      try {
        if (swRegistration && 'showNotification' in swRegistration) {
          await swRegistration.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: 'wartanusa-breaking',
            data: { url },
          });
          return;
        }
      } catch {
        // Fallback to standard Notification API below
      }

      try {
        const notif = new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
          tag: 'wartanusa-breaking',
        });
        notif.onclick = () => {
          window.focus();
          if (url.startsWith('http')) {
            window.open(url, '_blank', 'noopener,noreferrer');
          }
        };
      } catch {
        // In-app toast already shown
      }
    },
    [appendLog, swRegistration]
  );

  // Check existing VAPID subscription if service worker is ready
  useEffect(() => {
    if (!swRegistration || !('pushManager' in swRegistration)) return;
    swRegistration.pushManager
      .getSubscription()
      .then((sub) => {
        if (sub) {
          endpointRef.current = sub.endpoint;
          setIsSubscribedVapid(true);
        }
      })
      .catch(() => {});
  }, [swRegistration]);

  const enableNotifications = useCallback(async () => {
    setIsBusy(true);
    setStatusMessage(null);

    try {
      if (typeof window === 'undefined' || !('Notification' in window)) {
        setPermission('unsupported');
        setEnabled(true);
        setStatusMessage(
          'Browser ini tidak mendukung notifikasi sistem; peringatan berita ditampilkan langsung di dalam aplikasi.'
        );
        return true;
      }

      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === 'denied') {
        setEnabled(false);
        setStatusMessage(
          'Izin notifikasi diblokir browser. Aktifkan izin notifikasi pada pengaturan situs browser Anda.'
        );
        return false;
      }

      if (result === 'granted') {
        setEnabled(true);

        if (swRegistration && 'pushManager' in swRegistration) {
          try {
            const keyRes = await fetch('/api/push/vapid-public-key');
            if (keyRes.ok) {
              const { publicKey } = (await keyRes.json()) as { publicKey: string };
              let sub = await swRegistration.pushManager.getSubscription();
              if (!sub) {
                sub = await swRegistration.pushManager.subscribe({
                  userVisibleOnly: true,
                  applicationServerKey: urlBase64ToUint8Array(publicKey),
                });
              }
              endpointRef.current = sub.endpoint;
              await fetch('/api/push/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  subscription: sub.toJSON(),
                  edition,
                  categories: [alertCategory],
                }),
              });
              setIsSubscribedVapid(true);
              setStatusMessage('Notifikasi push Web Push (VAPID) aktif.');
              return true;
            }
          } catch {
            // Fall back to Service Worker / Notification polling mode
          }
        }

        setStatusMessage('Notifikasi berita aktif melalui Service Worker.');
        return true;
      }

      return false;
    } finally {
      setIsBusy(false);
    }
  }, [alertCategory, edition, swRegistration]);

  const disableNotifications = useCallback(async () => {
    setIsBusy(true);
    setStatusMessage(null);
    try {
      if (swRegistration && 'pushManager' in swRegistration) {
        const sub = await swRegistration.pushManager.getSubscription();
        if (sub) {
          await fetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint: sub.endpoint }),
          }).catch(() => {});
          await sub.unsubscribe().catch(() => {});
        }
      }
      endpointRef.current = null;
      setIsSubscribedVapid(false);
      setEnabled(false);
      setStatusMessage('Notifikasi berita dinonaktifkan.');
    } finally {
      setIsBusy(false);
    }
  }, [swRegistration]);

  const sendTestPush = useCallback(async () => {
    setIsBusy(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/push/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: endpointRef.current,
          edition,
          category: alertCategory,
        }),
      });
      if (!res.ok) throw new Error('Gagal mengirim uji notifikasi');

      const data = (await res.json()) as {
        delivered: number;
        notification: { title: string; body: string; url: string };
      };

      if (data.delivered > 0) {
        appendLog({
          id: `${Date.now()}-vapid`,
          title: data.notification.title,
          body: data.notification.body,
          url: data.notification.url,
          receivedAt: new Date().toISOString(),
          mode: 'web-push',
        });
        setStatusMessage('Push Web Push terkirim melalui Service Worker.');
      } else {
        await showClientNotification(
          data.notification.title,
          data.notification.body,
          data.notification.url,
          permission === 'granted' ? 'sw-local' : 'in-app'
        );
        setStatusMessage(
          permission === 'granted'
            ? 'Notifikasi berita terbaru berhasil ditampilkan.'
            : 'Notifikasi uji ditampilkan di dalam aplikasi.'
        );
      }
    } catch {
      setStatusMessage('Tidak dapat terhubung ke server notifikasi.');
    } finally {
      setIsBusy(false);
    }
  }, [alertCategory, appendLog, edition, permission, showClientNotification]);

  // Background breaking news watcher when enabled
  useEffect(() => {
    if (!enabled) return;

    const checkBreaking = async () => {
      try {
        const res = await fetch(
          `/api/news/breaking?edition=${edition}&category=${alertCategory}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as { article: NewsArticle | null };
        const latest = data.article;
        if (!latest) return;

        if (!lastSeenIdRef.current) {
          lastSeenIdRef.current = latest.id;
          return;
        }

        if (lastSeenIdRef.current !== latest.id) {
          lastSeenIdRef.current = latest.id;
          await showClientNotification(
            `Berita Terkini · ${latest.sourceName}`,
            latest.title,
            latest.link,
            isSubscribedVapid ? 'web-push' : permission === 'granted' ? 'sw-local' : 'in-app'
          );
        }
      } catch {
        // Ignore transient offline polling errors
      }
    };

    const interval = setInterval(checkBreaking, 90 * 1000);
    return () => clearInterval(interval);
  }, [alertCategory, edition, enabled, isSubscribedVapid, permission, showClientNotification]);

  const clearLogs = useCallback(() => {
    setLogs([]);
    try {
      localStorage.removeItem(LOG_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    permission,
    enabled,
    alertCategory,
    setAlertCategory,
    isSubscribedVapid,
    isBusy,
    statusMessage,
    logs,
    inAppToast,
    dismissToast: () => setInAppToast(null),
    enableNotifications,
    disableNotifications,
    sendTestPush,
    clearLogs,
  };
}
