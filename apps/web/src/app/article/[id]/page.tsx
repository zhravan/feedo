"use client";

import { useArticle } from "@/hooks/use-articles";
import { markArticleAsRead, toggleArticleStar } from "@/lib/dexie";
import { Button, Icon, Skeleton, Toolbar } from "@feedo/ui";
import DOMPurify from "dompurify";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ArticlePage({ params }: { params: { id: string } }) {
  const article = useArticle(params.id);
  const [sanitizedHtml, setSanitizedHtml] = useState("");

  useEffect(() => {
    if (article) {
      markArticleAsRead(article.id);
      if (article.contentHtml) {
        setSanitizedHtml(DOMPurify.sanitize(article.contentHtml));
      }
    }
  }, [article]);

  if (!article) {
    return (
      <div className="flex h-screen flex-col">
        <Toolbar>
          <Skeleton className="h-6 w-48" />
        </Toolbar>
        <div className="flex-1 overflow-auto p-4 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  const handleToggleStar = async () => {
    await toggleArticleStar(article.id);
  };

  return (
    <div className="flex h-screen flex-col">
      <Toolbar className="justify-between">
        <Link href="/home">
          <Icon name="ArrowLeft" size={20} />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleStar}
            className="rounded-lg p-2 hover:bg-accent"
          >
            <Icon
              name={article.starred ? "Star" : "StarFour"}
              size={20}
              weight={article.starred ? "fill" : "regular"}
              className={article.starred ? "text-yellow-500" : ""}
            />
          </button>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 hover:bg-accent"
          >
            <Icon name="ArrowSquareOut" size={20} />
          </a>
        </div>
      </Toolbar>

      <div className="flex-1 overflow-auto">
        <article className="mx-auto max-w-3xl px-4 py-8">
          {article.imageUrl && (
            <img
              src={article.imageUrl}
              alt=""
              className="mb-6 h-64 w-full rounded-lg object-cover"
            />
          )}

          <h1 className="mb-4 text-3xl font-bold">{article.title}</h1>

          <div className="mb-6 flex items-center gap-4 text-sm text-muted-foreground">
            {article.author && <span>{article.author}</span>}
            {article.publishedAt && (
              <span>
                {new Date(article.publishedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            )}
          </div>

          {article.paywall && (
            <div className="mb-6 rounded-lg border border-destructive bg-destructive/10 p-4">
              <div className="flex items-center gap-2 text-destructive">
                <Icon name="Lock" size={20} />
                <span className="font-medium">This article may be behind a paywall</span>
              </div>
              <p className="mt-2 text-sm">
                Some content may not be available. Visit the source to read the full article.
              </p>
            </div>
          )}

          {sanitizedHtml ? (
            // biome-ignore lint/security/noDangerouslySetInnerHtml: Content is sanitized with DOMPurify
            <div
              className="prose prose-gray dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : article.summary ? (
            <p className="text-muted-foreground">{article.summary}</p>
          ) : (
            <p className="text-muted-foreground">No content available</p>
          )}

          {article.fulltextSource && (
            <div className="mt-6 text-sm text-muted-foreground">
              Content extracted using {article.fulltextSource}
            </div>
          )}

          <div className="mt-8 flex gap-4">
            <Button variant="outline" asChild>
              <a href={article.url} target="_blank" rel="noopener noreferrer">
                Read at Source
              </a>
            </Button>
          </div>
        </article>
      </div>
    </div>
  );
}
