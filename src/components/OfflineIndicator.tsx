import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Edition } from '../types/news';

interface OfflineIndicatorProps {
  edition: Edition;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ edition }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2.5 rounded-lg border border-amber-700/30 bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>
        {edition === 'US'
          ? 'Offline Mode — Showing cached news and saved articles.'
          : 'Mode Offline — Menampilkan berita tercache dan daftar bacaan tersimpan.'}
      </span>
    </div>
  );
};
