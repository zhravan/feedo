import { type LocalArticle, db, getSyncState, setSyncState } from "./dexie";

interface SyncResponse {
  folders: Array<{
    id: string;
    name: string;
    color?: string;
    position: number;
    createdAt: string;
    updatedAt: string;
    rev: number;
  }>;
  feeds: Array<{
    id: string;
    title: string;
    siteUrl: string;
    feedUrl: string;
    folderId?: string;
    color?: string;
    etag?: string;
    lastModified?: string;
    addedAt: string;
    updatedAt: string;
    rev: number;
  }>;
  articles: Array<{
    id: string;
    feedId: string;
    guid: string;
    title: string;
    author?: string;
    url: string;
    publishedAt?: string;
    summary?: string;
    contentText?: string;
    contentHtml?: string;
    imageUrl?: string;
    paywall: boolean;
    read: boolean;
    starred: boolean;
    archived: boolean;
    fulltextSource?: string;
    createdAt: string;
    updatedAt: string;
    rev: number;
  }>;
  rev: number;
}

export async function syncPull(): Promise<void> {
  const lastSyncRev = (await getSyncState("lastSyncRev")) || "0";

  const response = await fetch(`/api/sync/pull?rev=${lastSyncRev}`);

  if (!response.ok) {
    throw new Error("Sync pull failed");
  }

  const data: SyncResponse = await response.json();

  await db.transaction("rw", [db.folders, db.feeds, db.articles], async () => {
    if (data.folders.length > 0) {
      for (const folder of data.folders) {
        await db.folders.put({
          ...folder,
          createdAt: new Date(folder.createdAt),
          updatedAt: new Date(folder.updatedAt),
        });
      }
    }

    if (data.feeds.length > 0) {
      for (const feed of data.feeds) {
        await db.feeds.put({
          ...feed,
          addedAt: new Date(feed.addedAt),
          updatedAt: new Date(feed.updatedAt),
        });
      }
    }

    if (data.articles.length > 0) {
      for (const article of data.articles) {
        await db.articles.put({
          ...article,
          publishedAt: article.publishedAt ? new Date(article.publishedAt) : undefined,
          createdAt: new Date(article.createdAt),
          updatedAt: new Date(article.updatedAt),
        });
      }
    }
  });

  await setSyncState("lastSyncRev", data.rev.toString());
  await setSyncState("lastSyncAt", new Date().toISOString());
}

export async function syncPush(): Promise<void> {
  const dirtyArticles = await db.articles
    .filter((article) => article.updatedAt > new Date(Date.now() - 24 * 60 * 60 * 1000))
    .toArray();

  const payload = {
    articles: dirtyArticles.map((article) => ({
      id: article.id,
      read: article.read,
      starred: article.starred,
      archived: article.archived,
      rev: article.rev,
    })),
  };

  const response = await fetch("/api/sync/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Sync push failed");
  }
}

export async function performSync(): Promise<void> {
  await syncPull();
  await syncPush();
}

export function startBackgroundSync(): void {
  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      if ("sync" in registration) {
        (registration as any).sync.register("feed-sync");
      }
    });
  }
}
