"use client";

import { addFeed } from "@/lib/dexie";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Icon, Tabs, TabsContent, TabsList, TabsTrigger, Toolbar } from "@feedo/ui";
import Link from "next/link";
import { useState } from "react";

const POPULAR_FEEDS = [
  { title: "Hacker News", url: "https://hnrss.org/frontpage", category: "Tech" },
  { title: "GitHub Blog", url: "https://github.blog/feed/", category: "Tech" },
  { title: "Vercel Blog", url: "https://vercel.com/atom", category: "Tech" },
  { title: "TechCrunch", url: "https://techcrunch.com/feed/", category: "News" },
  { title: "The Verge", url: "https://www.theverge.com/rss/index.xml", category: "Tech" },
  { title: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", category: "Tech" },
];

export default function AddFeedPage() {
  const [activeTab, setActiveTab] = useState("url");
  const [feedUrl, setFeedUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [opmlFile, setOpmlFile] = useState<File | null>(null);

  const handleAddFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedUrl) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/feeds/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: feedUrl }),
      });

      if (!response.ok) {
        throw new Error("Failed to validate feed");
      }

      const data = await response.json();

      await addFeed({
        id: crypto.randomUUID(),
        title: data.title,
        siteUrl: data.siteUrl,
        feedUrl: data.feedUrl,
        addedAt: new Date(),
      });

      setFeedUrl("");
      window.location.href = "/home";
    } catch (err) {
      setError("Failed to add feed. Please check the URL and try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPopularFeed = async (url: string, title: string) => {
    setIsLoading(true);
    try {
      await addFeed({
        id: crypto.randomUUID(),
        title,
        siteUrl: url,
        feedUrl: url,
        addedAt: new Date(),
      });
      window.location.href = "/home";
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportOPML = async () => {
    if (!opmlFile) return;

    setIsLoading(true);
    setError("");

    try {
      const text = await opmlFile.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, "text/xml");
      const outlines = doc.querySelectorAll("outline[type='rss'], outline[xmlUrl]");

      for (const outline of outlines) {
        const feedUrl = outline.getAttribute("xmlUrl");
        const title = outline.getAttribute("title") || outline.getAttribute("text");
        const siteUrl = outline.getAttribute("htmlUrl");

        if (feedUrl && title) {
          await addFeed({
            id: crypto.randomUUID(),
            title,
            siteUrl: siteUrl || feedUrl,
            feedUrl,
            addedAt: new Date(),
          });
        }
      }

      window.location.href = "/home";
    } catch (err) {
      setError("Failed to import OPML file");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportOPML = async () => {
    try {
      const response = await fetch("/api/feeds/export");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "feedo-feeds.opml";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen flex-col">
      <Toolbar className="justify-between">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Icon name="ArrowLeft" size={20} />
          </Link>
          <h1 className="text-lg font-semibold">Add Feed</h1>
        </div>
      </Toolbar>

      <div className="flex-1 overflow-auto p-4">
        <div className="mx-auto max-w-2xl space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="url" active={activeTab === "url"} className="flex-1">
                By URL
              </TabsTrigger>
              <TabsTrigger value="popular" active={activeTab === "popular"} className="flex-1">
                Popular
              </TabsTrigger>
              <TabsTrigger value="opml" active={activeTab === "opml"} className="flex-1">
                OPML
              </TabsTrigger>
            </TabsList>

            <TabsContent value="url">
              <Card>
                <CardHeader>
                  <CardTitle>Add Feed by URL</CardTitle>
                  <CardDescription>Enter the RSS or Atom feed URL</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddFeed} className="space-y-4">
                    <div className="space-y-2">
                      <label htmlFor="feedUrl" className="text-sm font-medium">
                        Feed URL
                      </label>
                      <input
                        id="feedUrl"
                        type="url"
                        value={feedUrl}
                        onChange={(e) => setFeedUrl(e.target.value)}
                        placeholder="https://example.com/feed"
                        required
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                    <Button type="submit" disabled={isLoading}>
                      {isLoading ? "Adding..." : "Add Feed"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="popular">
              <Card>
                <CardHeader>
                  <CardTitle>Popular Feeds</CardTitle>
                  <CardDescription>Quick add popular RSS feeds</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {POPULAR_FEEDS.map((feed) => (
                      <div
                        key={feed.url}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div>
                          <div className="font-medium">{feed.title}</div>
                          <div className="text-sm text-muted-foreground">{feed.category}</div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleAddPopularFeed(feed.url, feed.title)}
                          disabled={isLoading}
                        >
                          Add
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="opml">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Import OPML</CardTitle>
                    <CardDescription>Import feeds from an OPML file</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <input
                        type="file"
                        accept=".opml,.xml"
                        onChange={(e) => setOpmlFile(e.target.files?.[0] || null)}
                        className="w-full"
                      />
                      {error && <p className="text-sm text-destructive">{error}</p>}
                      <Button
                        onClick={handleImportOPML}
                        disabled={!opmlFile || isLoading}
                      >
                        {isLoading ? "Importing..." : "Import OPML"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Export OPML</CardTitle>
                    <CardDescription>Export your feeds to an OPML file</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleExportOPML} variant="outline">
                      Export OPML
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

