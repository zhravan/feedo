import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/dexie";

export function useFeeds(folderId?: string) {
  return useLiveQuery(async () => {
    if (folderId) {
      return await db.feeds.where("folderId").equals(folderId).sortBy("addedAt");
    }
    return await db.feeds.orderBy("addedAt").toArray();
  }, [folderId]);
}

export function useFeed(id: string) {
  return useLiveQuery(async () => {
    return await db.feeds.get(id);
  }, [id]);
}

export function useFolders() {
  return useLiveQuery(async () => {
    return await db.folders.orderBy("position").toArray();
  });
}

export function useFolder(id: string) {
  return useLiveQuery(async () => {
    return await db.folders.get(id);
  }, [id]);
}

