import type { Edition } from '../types/news';
import { CATEGORIES } from '../types/news';

export function formatRelativeTime(isoDate: string, edition: Edition): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return edition === 'US' ? 'Just now' : 'Baru saja';
  }

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.max(1, Math.floor(diffMs / 60000));

  if (diffMin < 60) {
    return edition === 'US' ? `${diffMin}m ago` : `${diffMin} menit lalu`;
  }

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return edition === 'US' ? `${diffHours}h ago` : `${diffHours} jam lalu`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return edition === 'US' ? `${diffDays}d ago` : `${diffDays} hari lalu`;
  }

  return date.toLocaleDateString(edition === 'US' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatFullDateTime(isoDate: string, edition: Edition): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(edition === 'US' ? 'en-US' : 'id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatEditorialToday(edition: Edition): string {
  return new Date().toLocaleDateString(edition === 'US' ? 'en-US' : 'id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getCategoryLabel(categoryId: string, edition: Edition): string {
  if (categoryId === 'search') {
    return edition === 'US' ? 'Search' : 'Pencarian';
  }
  if (categoryId === 'saved') {
    return edition === 'US' ? 'Saved' : 'Tersimpan';
  }
  const found = CATEGORIES.find((c) => c.id === categoryId);
  if (!found) return edition === 'US' ? 'News' : 'Berita';
  return edition === 'US' ? found.labelEn : found.labelId;
}
