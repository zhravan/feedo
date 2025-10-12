import MiniSearch from "minisearch";
import { type LocalArticle, db } from "./dexie";

let searchIndex: MiniSearch<LocalArticle> | null = null;

export function getSearchIndex(): MiniSearch<LocalArticle> {
  if (!searchIndex) {
    searchIndex = new MiniSearch({
      fields: ["title", "contentText", "author"],
      storeFields: ["id", "title", "author", "url", "imageUrl", "publishedAt", "feedId"],
      searchOptions: {
        boost: { title: 2, author: 1.5 },
        fuzzy: 0.2,
        prefix: true,
      },
    });
  }
  return searchIndex;
}

export async function buildSearchIndex(): Promise<void> {
  const index = getSearchIndex();
  const articles = await db.articles.toArray();

  const documentsToIndex = articles
    .filter((article) => !article.archived)
    .map((article) => ({
      id: article.id,
      title: article.title,
      contentText: article.contentText || article.summary || "",
      author: article.author || "",
      url: article.url,
      imageUrl: article.imageUrl,
      publishedAt: article.publishedAt,
      feedId: article.feedId,
    })) as unknown as LocalArticle[];

  index.removeAll();
  index.addAll(documentsToIndex);
}

export async function addToSearchIndex(article: LocalArticle): Promise<void> {
  const index = getSearchIndex();

  if (article.archived) {
    return;
  }

  index.add({
    id: article.id,
    title: article.title,
    contentText: article.contentText || article.summary || "",
    author: article.author || "",
    url: article.url,
    imageUrl: article.imageUrl,
    publishedAt: article.publishedAt,
    feedId: article.feedId,
  } as unknown as LocalArticle);
}

export async function removeFromSearchIndex(articleId: string): Promise<void> {
  const index = getSearchIndex();
  index.remove({ id: articleId } as LocalArticle);
}

export async function updateSearchIndex(article: LocalArticle): Promise<void> {
  await removeFromSearchIndex(article.id);
  await addToSearchIndex(article);
}

export function searchArticles(query: string, options?: { feedId?: string; limit?: number }) {
  const index = getSearchIndex();
  const results = index.search(query);

  let filteredResults = results;

  if (options?.feedId) {
    filteredResults = results.filter((result: any) => result.feedId === options.feedId);
  }

  if (options?.limit) {
    filteredResults = filteredResults.slice(0, options.limit);
  }

  return filteredResults;
}

export async function initializeSearch(): Promise<void> {
  await buildSearchIndex();
}
