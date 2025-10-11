"use client";

import { markArticleAsRead, toggleArticleStar, type LocalArticle } from "@/lib/dexie";
import { EmptyState, Icon } from "@feedo/ui";
import { motion } from "framer-motion";
import Link from "next/link";

interface ArticleListProps {
  articles: LocalArticle[];
}

export function ArticleList({ articles }: ArticleListProps) {
  if (!articles || articles.length === 0) {
    return (
      <EmptyState
        icon={<Icon name="Article" size={48} />}
        title="No articles"
        description="Add a feed to start reading"
      />
    );
  }

  return (
    <div className="divide-y divide-border">
      {articles.map((article) => (
        <ArticleItem key={article.id} article={article} />
      ))}
    </div>
  );
}

function ArticleItem({ article }: { article: LocalArticle }) {
  const handleToggleStar = async (e: React.MouseEvent) => {
    e.preventDefault();
    await toggleArticleStar(article.id);
  };

  const handleMarkRead = async () => {
    if (!article.read) {
      await markArticleAsRead(article.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        href={`/article/${article.id}`}
        onClick={handleMarkRead}
        className="block p-4 hover:bg-accent transition-colors"
      >
        <div className="flex gap-4">
          {article.imageUrl && (
            <div className="flex-shrink-0">
              <img
                src={article.imageUrl}
                alt=""
                className="h-20 w-20 rounded-lg object-cover"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3
              className={`text-base font-medium line-clamp-2 ${article.read ? "text-muted-foreground" : ""}`}
            >
              {article.title}
            </h3>
            {article.summary && (
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {article.summary}
              </p>
            )}
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              {article.author && <span>{article.author}</span>}
              {article.publishedAt && (
                <span>
                  {new Date(article.publishedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              )}
              {article.paywall && (
                <span className="flex items-center gap-1">
                  <Icon name="Lock" size={12} />
                  Paywall
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleToggleStar}
            className="flex-shrink-0 p-2 hover:bg-secondary rounded-lg"
          >
            <Icon
              name={article.starred ? "Star" : "StarFour"}
              size={20}
              weight={article.starred ? "fill" : "regular"}
              className={article.starred ? "text-yellow-500" : ""}
            />
          </button>
        </div>
      </Link>
    </motion.div>
  );
}

