import { useState, useEffect, useCallback } from "react";
import { searchArticles, initializeSearch } from "@/lib/search";
import { db } from "@/lib/dexie";

interface SearchResult {
  id: string;
  title: string;
  author?: string;
  url: string;
  imageUrl?: string;
  publishedAt?: Date;
  feedId: string;
  score: number;
}

export function useSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      await initializeSearch();
      setIsInitialized(true);
    };
    init();
  }, []);

  const search = useCallback(
    async (searchQuery: string, options?: { feedId?: string; limit?: number }) => {
      if (!searchQuery.trim() || !isInitialized) {
        setResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const searchResults = searchArticles(searchQuery, options);
        setResults(searchResults as SearchResult[]);
      } catch (error) {
        console.error("Search error:", error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [isInitialized]
  );

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (query) {
        search(query);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(debounce);
  }, [query, search]);

  return {
    query,
    setQuery,
    results,
    isSearching,
    isInitialized,
    search,
  };
}

export function useArticleDetails(articleId: string) {
  const [article, setArticle] = useState<unknown>(null);

  useEffect(() => {
    const fetchArticle = async () => {
      const result = await db.articles.get(articleId);
      setArticle(result);
    };
    fetchArticle();
  }, [articleId]);

  return article;
}

