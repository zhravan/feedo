import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/dexie";

export function useArticles(feedId?: string) {
  return useLiveQuery(async () => {
    if (feedId) {
      return await db.articles
        .where("feedId")
        .equals(feedId)
        .reverse()
        .sortBy("publishedAt");
    }
    return await db.articles.reverse().sortBy("publishedAt");
  }, [feedId]);
}

export function useUnreadArticles(feedId?: string) {
  return useLiveQuery(async () => {
    let query = db.articles.where("read").equals(0);
    
    if (feedId) {
      query = query.and((article) => article.feedId === feedId);
    }

    return await query.reverse().sortBy("publishedAt");
  }, [feedId]);
}

export function useStarredArticles() {
  return useLiveQuery(async () => {
    return await db.articles.where("starred").equals(1).reverse().sortBy("publishedAt");
  });
}

export function useArticle(id: string) {
  return useLiveQuery(async () => {
    return await db.articles.get(id);
  }, [id]);
}

export function useUnreadCount(feedId?: string) {
  return useLiveQuery(async () => {
    let query = db.articles.where("read").equals(0);
    
    if (feedId) {
      query = query.and((article) => article.feedId === feedId);
    }

    return await query.count();
  }, [feedId]);
}

