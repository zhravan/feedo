"use client";

import { ArticleList } from "@/components/articles/article-list";
import { SearchBar } from "@/components/search/search-bar";
import { useArticles, useStarredArticles, useUnreadArticles } from "@/hooks/use-articles";
import { useSync } from "@/hooks/use-sync";
import { Badge, Icon, Tabs, TabsContent, TabsList, TabsTrigger, Toolbar } from "@feedo/ui";
import { useState } from "react";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("unread");
  const { sync, isSyncing } = useSync();

  const allArticles = useArticles();
  const unreadArticles = useUnreadArticles();
  const starredArticles = useStarredArticles();

  const articles =
    activeTab === "unread"
      ? unreadArticles
      : activeTab === "starred"
        ? starredArticles
        : allArticles;

  return (
    <div className="flex h-screen flex-col">
      <Toolbar className="justify-between">
        <div className="flex items-center gap-2">
          <Icon name="Rss" size={24} className="text-primary" />
          <h1 className="text-lg font-semibold">Feedo</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => sync()}
            disabled={isSyncing}
            className="rounded-lg p-2 hover:bg-accent"
          >
            <Icon
              name="ArrowsClockwise"
              size={20}
              className={isSyncing ? "animate-spin" : ""}
            />
          </button>
          <a href="/settings" className="rounded-lg p-2 hover:bg-accent">
            <Icon name="Gear" size={20} />
          </a>
        </div>
      </Toolbar>

      <div className="border-b border-border px-4 py-2">
        <SearchBar />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger value="unread" active={activeTab === "unread"} className="relative">
            Unread
            {unreadArticles && unreadArticles.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {unreadArticles.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="starred" active={activeTab === "starred"}>
            Starred
          </TabsTrigger>
          <TabsTrigger value="all" active={activeTab === "all"}>
            All
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unread" className="flex-1 overflow-auto">
          <ArticleList articles={articles || []} />
        </TabsContent>

        <TabsContent value="starred" className="flex-1 overflow-auto">
          <ArticleList articles={articles || []} />
        </TabsContent>

        <TabsContent value="all" className="flex-1 overflow-auto">
          <ArticleList articles={articles || []} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

