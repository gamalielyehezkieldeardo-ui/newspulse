export type Edition = 'ID' | 'US';

export type CategoryId =
  | 'headlines'
  | 'nation'
  | 'world'
  | 'business'
  | 'technology'
  | 'science'
  | 'entertainment'
  | 'sports'
  | 'health';

export interface RelatedCoverageItem {
  title: string;
  link: string;
  source: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  rawTitle: string;
  link: string;
  sourceName: string;
  sourceUrl: string;
  pubDate: string;
  isoDate: string;
  category: string;
  edition: Edition;
  related: RelatedCoverageItem[];
}

export interface NewsFeedResult {
  items: NewsArticle[];
  channelTitle: string;
  lastBuildDate: string;
  edition: Edition;
  category: string;
  query: string;
  fetchedAt: string;
}

export interface NotificationLogItem {
  id: string;
  title: string;
  body: string;
  url: string;
  receivedAt: string;
  mode: 'web-push' | 'sw-local' | 'in-app';
}

export interface CategoryMeta {
  id: CategoryId;
  labelId: string;
  labelEn: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'headlines', labelId: 'Terkini', labelEn: 'Top Stories' },
  { id: 'nation', labelId: 'Nasional', labelEn: 'National' },
  { id: 'world', labelId: 'Dunia', labelEn: 'World' },
  { id: 'business', labelId: 'Bisnis', labelEn: 'Business' },
  { id: 'technology', labelId: 'Teknologi', labelEn: 'Technology' },
  { id: 'science', labelId: 'Sains', labelEn: 'Science' },
  { id: 'sports', labelId: 'Olahraga', labelEn: 'Sports' },
  { id: 'entertainment', labelId: 'Hiburan', labelEn: 'Entertainment' },
  { id: 'health', labelId: 'Kesehatan', labelEn: 'Health' },
];
