import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import { XMLParser } from 'fast-xml-parser';
import fs from 'fs';
import { createRequire } from 'module';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import type webpushTypes from 'web-push';

const require = createRequire(import.meta.url);
const webpush = require('web-push') as typeof webpushTypes;

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface RelatedCoverageItem {
  title: string;
  link: string;
  source: string;
}

interface NewsArticle {
  id: string;
  title: string;
  rawTitle: string;
  link: string;
  sourceName: string;
  sourceUrl: string;
  pubDate: string;
  isoDate: string;
  category: string;
  edition: 'ID' | 'US';
  related: RelatedCoverageItem[];
}

interface NewsFeedResult {
  items: NewsArticle[];
  channelTitle: string;
  lastBuildDate: string;
  edition: 'ID' | 'US';
  category: string;
  query: string;
  fetchedAt: string;
}

interface StoredSubscription {
  subscription: webpushTypes.PushSubscription;
  edition: 'ID' | 'US';
  categories: string[];
  createdAt: string;
}

const VALID_CATEGORIES = new Set([
  'headlines',
  'nation',
  'world',
  'business',
  'technology',
  'science',
  'entertainment',
  'sports',
  'health',
]);

const TOPIC_MAP: Record<string, string> = {
  nation: 'NATION',
  world: 'WORLD',
  business: 'BUSINESS',
  technology: 'TECHNOLOGY',
  science: 'SCIENCE',
  entertainment: 'ENTERTAINMENT',
  sports: 'SPORTS',
  health: 'HEALTH',
};

const newsCache = new Map<string, { expiresAt: number; data: NewsFeedResult }>();
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes

const subscriptions = new Map<string, StoredSubscription>();

function getOrCreateVapidKeys(): { publicKey: string; privateKey: string } {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return {
      publicKey: process.env.VAPID_PUBLIC_KEY,
      privateKey: process.env.VAPID_PRIVATE_KEY,
    };
  }
  const cachePath = path.join(os.tmpdir(), 'wartanusa-vapid-keys.json');
  try {
    if (fs.existsSync(cachePath)) {
      const parsed = JSON.parse(fs.readFileSync(cachePath, 'utf-8')) as {
        publicKey?: string;
        privateKey?: string;
      };
      if (parsed.publicKey && parsed.privateKey) {
        return { publicKey: parsed.publicKey, privateKey: parsed.privateKey };
      }
    }
  } catch {
    // Ignore cache read failures
  }
  const generated = webpush.generateVAPIDKeys();
  try {
    fs.writeFileSync(cachePath, JSON.stringify(generated), 'utf-8');
  } catch {
    // Ignore cache write failures
  }
  return generated;
}

const vapidKeys = getOrCreateVapidKeys();
webpush.setVapidDetails(
  'mailto:redaksi@wartanusa.example.com',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function extractRelatedFromDescription(html: string): RelatedCoverageItem[] {
  if (!html || typeof html !== 'string') return [];
  const results: RelatedCoverageItem[] = [];
  const liRegex = /<li>([\s\S]*?)<\/li>/gi;
  let match: RegExpExecArray | null;
  while ((match = liRegex.exec(html)) !== null && results.length < 3) {
    const block = match[1];
    const anchorMatch = /<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(block);
    const fontMatch = /<font[^>]*>([\s\S]*?)<\/font>/i.exec(block);
    if (anchorMatch) {
      const link = decodeHtmlEntities(anchorMatch[1]);
      const title = decodeHtmlEntities(anchorMatch[2].replace(/<[^>]+>/g, ''));
      const source = fontMatch
        ? decodeHtmlEntities(fontMatch[1].replace(/<[^>]+>/g, ''))
        : 'Google News';
      if (title && link.startsWith('https://')) {
        results.push({ title, link, source });
      }
    }
  }
  return results;
}

function splitHeadlineAndSource(rawTitle: string, fallbackSource: string): {
  title: string;
  sourceName: string;
} {
  const cleanRaw = decodeHtmlEntities(rawTitle);
  const lastDash = cleanRaw.lastIndexOf(' - ');
  if (lastDash > 12) {
    const candidateTitle = cleanRaw.slice(0, lastDash).trim();
    const candidateSource = cleanRaw.slice(lastDash + 3).trim();
    if (candidateSource.length > 0 && candidateSource.length < 60) {
      return {
        title: candidateTitle,
        sourceName: fallbackSource || candidateSource,
      };
    }
  }
  return {
    title: cleanRaw,
    sourceName: fallbackSource || 'Google News',
  };
}

function buildGoogleNewsUrl(edition: 'ID' | 'US', category: string, query: string): string {
  const localeParams =
    edition === 'US'
      ? 'hl=en-US&gl=US&ceid=US:en'
      : 'hl=id&gl=ID&ceid=ID:id';

  if (query.trim().length > 0) {
    return `https://news.google.com/rss/search?q=${encodeURIComponent(query.trim())}&${localeParams}`;
  }

  const topicCode = TOPIC_MAP[category];
  if (topicCode) {
    return `https://news.google.com/rss/headlines/section/topic/${topicCode}?${localeParams}`;
  }

  return `https://news.google.com/rss?${localeParams}`;
}

async function fetchGoogleNews(
  edition: 'ID' | 'US',
  category: string,
  query: string,
  forceRefresh = false
): Promise<NewsFeedResult> {
  const cacheKey = `${edition}:${category}:${query.trim().toLowerCase()}`;
  const now = Date.now();
  const cached = newsCache.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return cached.data;
  }

  const url = buildGoogleNewsUrl(edition, category, query);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'WartaNusa-NewsReader/1.0 (+https://news.google.com)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    });

    if (!response.ok) {
      throw new Error(`Google News RSS HTTP ${response.status}`);
    }

    const xmlText = await response.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      textNodeName: '#text',
      trimValues: true,
    });

    const parsed = parser.parse(xmlText) as {
      rss?: {
        channel?: {
          title?: string;
          lastBuildDate?: string;
          item?: unknown[] | Record<string, unknown>;
        };
      };
    };

    const channel = parsed?.rss?.channel;
    const rawItems = Array.isArray(channel?.item)
      ? channel.item
      : channel?.item
        ? [channel.item]
        : [];

    const items: NewsArticle[] = [];
    for (let i = 0; i < rawItems.length && items.length < 40; i++) {
      const entry = rawItems[i] as Record<string, unknown>;
      const rawTitle = typeof entry.title === 'string' ? entry.title : '';
      const link = typeof entry.link === 'string' ? entry.link : '';
      if (!rawTitle || !link) continue;

      const sourceNode = entry.source as
        | string
        | { '#text'?: string; '@_url'?: string }
        | undefined;
      const sourceText =
        typeof sourceNode === 'string'
          ? decodeHtmlEntities(sourceNode)
          : decodeHtmlEntities(sourceNode?.['#text'] || '');
      const sourceUrl =
        typeof sourceNode === 'object' && sourceNode?.['@_url']
          ? String(sourceNode['@_url'])
          : 'https://news.google.com';

      const { title, sourceName } = splitHeadlineAndSource(rawTitle, sourceText);
      const pubDate = typeof entry.pubDate === 'string' ? entry.pubDate : new Date().toUTCString();
      const parsedDate = new Date(pubDate);
      const isoDate = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      const guidNode = entry.guid as string | { '#text'?: string } | undefined;
      const guid =
        typeof guidNode === 'string'
          ? guidNode
          : guidNode?.['#text'] || link;

      const description = typeof entry.description === 'string' ? entry.description : '';
      const related = extractRelatedFromDescription(description);

      items.push({
        id: guid,
        title,
        rawTitle: decodeHtmlEntities(rawTitle),
        link,
        sourceName,
        sourceUrl,
        pubDate,
        isoDate,
        category: query.trim() ? 'search' : category,
        edition,
        related,
      });
    }

    items.sort((a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime());

    const result: NewsFeedResult = {
      items,
      channelTitle: decodeHtmlEntities(channel?.title || 'Google News'),
      lastBuildDate: channel?.lastBuildDate || new Date().toUTCString(),
      edition,
      category,
      query: query.trim(),
      fetchedAt: new Date().toISOString(),
    };

    newsCache.set(cacheKey, { expiresAt: now + CACHE_TTL_MS, data: result });
    return result;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/news', async (req: Request, res: Response) => {
    const editionParam = String(req.query.edition || 'ID').toUpperCase();
    const edition: 'ID' | 'US' = editionParam === 'US' ? 'US' : 'ID';

    const rawCategory = String(req.query.category || 'headlines').toLowerCase();
    const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'headlines';
    const query = String(req.query.q || '').slice(0, 120);
    const forceRefresh = req.query.refresh === '1';

    try {
      const feed = await fetchGoogleNews(edition, category, query, forceRefresh);
      res.setHeader('Cache-Control', 'public, max-age=120');
      res.json(feed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memuat berita dari Google News';
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/news/breaking', async (req: Request, res: Response) => {
    const editionParam = String(req.query.edition || 'ID').toUpperCase();
    const edition: 'ID' | 'US' = editionParam === 'US' ? 'US' : 'ID';
    const rawCategory = String(req.query.category || 'headlines').toLowerCase();
    const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'headlines';

    try {
      const feed = await fetchGoogleNews(edition, category, '', true);
      const latest = feed.items[0] || null;
      res.json({ article: latest, fetchedAt: feed.fetchedAt });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memeriksa berita terbaru';
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/push/vapid-public-key', (_req: Request, res: Response) => {
    res.json({ publicKey: vapidKeys.publicKey });
  });

  app.post('/api/push/subscribe', (req: Request, res: Response) => {
    const body = req.body as {
      subscription?: webpushTypes.PushSubscription;
      edition?: string;
      categories?: string[];
    };

    if (
      !body?.subscription?.endpoint ||
      !body.subscription.keys?.p256dh ||
      !body.subscription.keys?.auth
    ) {
      res.status(400).json({ error: 'Langganan push tidak valid.' });
      return;
    }

    const edition: 'ID' | 'US' = body.edition === 'US' ? 'US' : 'ID';
    const categories = Array.isArray(body.categories)
      ? body.categories.filter((c) => VALID_CATEGORIES.has(c))
      : ['headlines'];

    subscriptions.set(body.subscription.endpoint, {
      subscription: body.subscription,
      edition,
      categories: categories.length > 0 ? categories : ['headlines'],
      createdAt: new Date().toISOString(),
    });

    res.json({ ok: true, count: subscriptions.size });
  });

  app.post('/api/push/unsubscribe', (req: Request, res: Response) => {
    const body = req.body as { endpoint?: string };
    if (body?.endpoint) {
      subscriptions.delete(body.endpoint);
    }
    res.json({ ok: true, count: subscriptions.size });
  });

  app.post('/api/push/send-test', async (req: Request, res: Response) => {
    const body = req.body as { endpoint?: string; edition?: string; category?: string };
    const edition: 'ID' | 'US' = body?.edition === 'US' ? 'US' : 'ID';
    const category =
      body?.category && VALID_CATEGORIES.has(body.category) ? body.category : 'headlines';

    let headlineTitle =
      edition === 'US'
        ? 'Live Breaking News Alert from WartaNusa'
        : 'Berita Terkini WartaNusa siap dibaca';
    let headlineSource = 'Google News';
    let headlineLink = '/';

    try {
      const feed = await fetchGoogleNews(edition, category, '', false);
      if (feed.items[0]) {
        headlineTitle = feed.items[0].title;
        headlineSource = feed.items[0].sourceName;
        headlineLink = feed.items[0].link;
      }
    } catch {
      // Keep fallback notification copy
    }

    const payload = JSON.stringify({
      title: `Berita Terkini · ${headlineSource}`,
      body: headlineTitle,
      url: headlineLink,
      tag: 'wartanusa-breaking',
    });

    let delivered = 0;
    const targets: StoredSubscription[] = [];
    if (body?.endpoint && subscriptions.has(body.endpoint)) {
      const target = subscriptions.get(body.endpoint);
      if (target) targets.push(target);
    } else {
      for (const sub of subscriptions.values()) {
        targets.push(sub);
      }
    }

    await Promise.all(
      targets.map(async (item) => {
        try {
          await webpush.sendNotification(item.subscription, payload);
          delivered += 1;
        } catch (err: unknown) {
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            subscriptions.delete(item.subscription.endpoint);
          }
        }
      })
    );

    res.json({
      ok: true,
      delivered,
      notification: {
        title: `Berita Terkini · ${headlineSource}`,
        body: headlineTitle,
        url: headlineLink,
      },
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WartaNusa server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
