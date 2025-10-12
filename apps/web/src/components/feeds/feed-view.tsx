"use client";

import { ArticleList } from "@/components/articles/article-list";
import { useArticles } from "@/hooks/use-articles";
import { useFeed } from "@/hooks/use-feeds";
import { Icon, Skeleton, Toolbar } from "@feedo/ui";
import Link from "next/link";

export function FeedView({ feedId }: { feedId: string }) {
  const feed = useFeed(feedId);
  const articles = useArticles(feedId);

  if (!feed) {
    return (
      <div className="flex h-screen flex-col">
        <Toolbar>
          <Skeleton className="h-6 w-48" />
        </Toolbar>
        <div className="flex-1 p-4 space-y-4">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={`skeleton-${i}`} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Toolbar className="justify-between">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Icon name="ArrowLeft" size={20} />
          </Link>
          <div className="flex items-center gap-2">
            {feed.color && (
              <div className="h-6 w-6 rounded" style={{ backgroundColor: feed.color }} />
            )}
            <h1 className="text-lg font-semibold">{feed.title}</h1>
          </div>
        </div>
        <a href={feed.siteUrl} target="_blank" rel="noopener noreferrer">
          <Icon name="ArrowSquareOut" size={20} />
        </a>
      </Toolbar>

      <div className="flex-1 overflow-auto">
        <ArticleList articles={articles || []} />
      </div>
    </div>
  );
}
