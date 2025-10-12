import Dexie, { type EntityTable } from "dexie";

export interface LocalFeed {
  id: string;
  title: string;
  siteUrl: string;
  feedUrl: string;
  folderId?: string;
  color?: string;
  etag?: string;
  lastModified?: string;
  addedAt: Date;
  updatedAt: Date;
  rev: number;
}

export interface LocalFolder {
  id: string;
  name: string;
  color?: string;
  position: number;
  createdAt: Date;
  updatedAt: Date;
  rev: number;
}

export interface LocalArticle {
  id: string;
  feedId: string;
  guid: string;
  title: string;
  author?: string;
  url: string;
  publishedAt?: Date;
  summary?: string;
  contentText?: string;
  contentHtml?: string;
  imageUrl?: string;
  paywall: boolean;
  read: boolean;
  starred: boolean;
  archived: boolean;
  fulltextSource?: string;
  createdAt: Date;
  updatedAt: Date;
  rev: number;
}

export interface LocalRule {
  id: string;
  name: string;
  criteriaJson: Record<string, unknown>;
  actionsJson: Record<string, unknown>[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  rev: number;
}

export interface LocalDevice {
  id: string;
  name: string;
  lastSyncAt?: Date;
  rev: number;
}

export interface LocalSyncState {
  key: string;
  value: string;
  updatedAt: Date;
}

const db = new Dexie("FeedoDB") as Dexie & {
  feeds: EntityTable<LocalFeed, "id">;
  folders: EntityTable<LocalFolder, "id">;
  articles: EntityTable<LocalArticle, "id">;
  rules: EntityTable<LocalRule, "id">;
  devices: EntityTable<LocalDevice, "id">;
  syncState: EntityTable<LocalSyncState, "key">;
};

db.version(1).stores({
  feeds: "id, feedUrl, folderId, addedAt, rev",
  folders: "id, position, rev",
  articles: "id, feedId, guid, [feedId+guid], publishedAt, read, starred, archived, rev",
  rules: "id, enabled, rev",
  devices: "id, lastSyncAt",
  syncState: "key, updatedAt",
});

export { db };

export async function addFeed(feed: Omit<LocalFeed, "rev" | "updatedAt">): Promise<string> {
  const now = new Date();
  const id = await db.feeds.add({
    ...feed,
    updatedAt: now,
    rev: 0,
  });
  return id;
}

export async function updateFeed(id: string, updates: Partial<LocalFeed>): Promise<void> {
  await db.feeds.update(id, {
    ...updates,
    updatedAt: new Date(),
    rev: (await db.feeds.get(id))?.rev ?? 0 + 1,
  });
}

export async function deleteFeed(id: string): Promise<void> {
  await db.feeds.delete(id);
  await db.articles.where("feedId").equals(id).delete();
}

export async function addFolder(folder: Omit<LocalFolder, "rev" | "updatedAt">): Promise<string> {
  const now = new Date();
  const id = await db.folders.add({
    ...folder,
    updatedAt: now,
    rev: 0,
  });
  return id;
}

export async function updateFolder(id: string, updates: Partial<LocalFolder>): Promise<void> {
  await db.folders.update(id, {
    ...updates,
    updatedAt: new Date(),
    rev: (await db.folders.get(id))?.rev ?? 0 + 1,
  });
}

export async function deleteFolder(id: string): Promise<void> {
  await db.folders.delete(id);
  await db.feeds.where("folderId").equals(id).modify({ folderId: undefined });
}

export async function addArticle(
  article: Omit<LocalArticle, "rev" | "updatedAt">
): Promise<string> {
  const now = new Date();
  const existing = await db.articles
    .where("[feedId+guid]")
    .equals([article.feedId, article.guid])
    .first();

  if (existing) {
    return existing.id;
  }

  const id = await db.articles.add({
    ...article,
    updatedAt: now,
    rev: 0,
  });
  return id;
}

export async function updateArticle(id: string, updates: Partial<LocalArticle>): Promise<void> {
  await db.articles.update(id, {
    ...updates,
    updatedAt: new Date(),
    rev: (await db.articles.get(id))?.rev ?? 0 + 1,
  });
}

export async function markArticleAsRead(id: string, read = true): Promise<void> {
  await updateArticle(id, { read });
}

export async function toggleArticleStar(id: string): Promise<void> {
  const article = await db.articles.get(id);
  if (article) {
    await updateArticle(id, { starred: !article.starred });
  }
}

export async function getUnreadCount(feedId?: string): Promise<number> {
  let query = db.articles.where("read").equals(0);

  if (feedId) {
    query = query.and((article) => article.feedId === feedId);
  }

  return await query.count();
}

export async function getStarredArticles(): Promise<LocalArticle[]> {
  return await db.articles.where("starred").equals(1).reverse().sortBy("publishedAt");
}

export async function getArticlesByFeed(feedId: string, limit = 50): Promise<LocalArticle[]> {
  return await db.articles
    .where("feedId")
    .equals(feedId)
    .reverse()
    .sortBy("publishedAt")
    .then((articles) => articles.slice(0, limit));
}

export async function setSyncState(key: string, value: string): Promise<void> {
  await db.syncState.put({
    key,
    value,
    updatedAt: new Date(),
  });
}

export async function getSyncState(key: string): Promise<string | null> {
  const state = await db.syncState.get(key);
  return state?.value ?? null;
}
