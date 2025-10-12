"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Icon } from "@feedo/ui";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Step = "welcome" | "add-feeds" | "preferences" | "complete";

const POPULAR_FEEDS = [
  { name: "Hacker News", url: "https://news.ycombinator.com/rss", category: "Tech" },
  { name: "TechCrunch", url: "https://techcrunch.com/feed/", category: "Tech" },
  { name: "The Verge", url: "https://www.theverge.com/rss/index.xml", category: "Tech" },
  { name: "BBC News", url: "http://feeds.bbci.co.uk/news/rss.xml", category: "News" },
  { name: "Reuters", url: "https://www.reusenews.com/rssfeed/topNews", category: "News" },
  { name: "Dev.to", url: "https://dev.to/feed", category: "Development" },
  { name: "CSS Tricks", url: "https://css-tricks.com/feed/", category: "Development" },
  { name: "Smashing Magazine", url: "https://www.smashingmagazine.com/feed/", category: "Design" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>("welcome");
  const [selectedFeeds, setSelectedFeeds] = useState<string[]>([]);
  const [customFeedUrl, setCustomFeedUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleAddFeeds = async () => {
    if (selectedFeeds.length === 0 && !customFeedUrl) {
      setCurrentStep("preferences");
      return;
    }

    setIsLoading(true);
    
    try {
      // Add selected popular feeds
      for (const feedUrl of selectedFeeds) {
        const feed = POPULAR_FEEDS.find(f => f.url === feedUrl);
        if (feed) {
          await fetch("/api/feeds", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url: feed.url,
              name: feed.name,
            }),
          });
        }
      }

      // Add custom feed if provided
      if (customFeedUrl) {
        await fetch("/api/feeds", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: customFeedUrl }),
        });
      }

      setCurrentStep("preferences");
    } catch (error) {
      console.error("Error adding feeds:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    // Mark onboarding as complete (could store in user preferences)
    router.push("/home");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 p-4">
      <div className="mx-auto max-w-2xl pt-12">
        {/* Progress indicator */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {["welcome", "add-feeds", "preferences", "complete"].map((step, index) => (
            <div
              key={step}
              className={`h-2 w-16 rounded-full transition-colors ${
                index <= ["welcome", "add-feeds", "preferences", "complete"].indexOf(currentStep)
                  ? "bg-primary"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Welcome Step */}
        {currentStep === "welcome" && (
          <Card>
            <CardHeader className="text-center">
              <Icon name="Rss" size={64} className="mx-auto mb-4 text-primary" />
              <CardTitle className="text-3xl">Welcome to Feedo!</CardTitle>
              <CardDescription className="text-lg">
                Let's get you set up in just a few steps
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Icon name="WifiSlash" size={24} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Works Offline</h3>
                    <p className="text-sm text-muted-foreground">
                      All your articles sync for offline reading
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Icon name="Sparkle" size={24} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">AI Summaries</h3>
                    <p className="text-sm text-muted-foreground">
                      Get the gist of articles quickly with AI
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Icon name="ArrowsClockwise" size={24} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Multi-Device Sync</h3>
                    <p className="text-sm text-muted-foreground">
                      Read on any device, everything stays in sync
                    </p>
                  </div>
                </div>
              </div>
              <Button 
                className="w-full" 
                size="lg"
                onClick={() => setCurrentStep("add-feeds")}
              >
                Get Started
                <Icon name="ArrowRight" size={20} className="ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Add Feeds Step */}
        {currentStep === "add-feeds" && (
          <Card>
            <CardHeader>
              <CardTitle>Add Your First Feeds</CardTitle>
              <CardDescription>
                Choose from popular feeds or add your own RSS/Atom URLs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-3 font-medium">Popular Feeds</h3>
                <div className="grid gap-2">
                  {POPULAR_FEEDS.map((feed) => (
                    <label
                      key={feed.url}
                      className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50"
                    >
                      <input
                        type="checkbox"
                        checked={selectedFeeds.includes(feed.url)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFeeds([...selectedFeeds, feed.url]);
                          } else {
                            setSelectedFeeds(selectedFeeds.filter(url => url !== feed.url));
                          }
                        }}
                        className="h-4 w-4"
                      />
                      <div className="flex-1">
                        <div className="font-medium">{feed.name}</div>
                        <div className="text-xs text-muted-foreground">{feed.category}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-medium">Add Custom Feed</h3>
                <div className="flex gap-2">
                  <input
                    placeholder="https://example.com/feed.xml"
                    value={customFeedUrl}
                    onChange={(e) => setCustomFeedUrl(e.target.value)}
                    className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setCurrentStep("preferences")}
                >
                  Skip for now
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleAddFeeds}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Icon name="SpinnerGap" size={16} className="mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Continue"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Preferences Step */}
        {currentStep === "preferences" && (
          <Card>
            <CardHeader>
              <CardTitle>Set Your Preferences</CardTitle>
              <CardDescription>
                Customize how Feedo works for you
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">AI Summaries</h3>
                      <p className="text-sm text-muted-foreground">
                        Generate summaries for long articles
                      </p>
                    </div>
                    <input type="checkbox" defaultChecked className="h-4 w-4" />
                  </div>
                </div>
                
                <div className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Auto-sync</h3>
                      <p className="text-sm text-muted-foreground">
                        Automatically sync articles for offline reading
                      </p>
                    </div>
                    <input type="checkbox" defaultChecked className="h-4 w-4" />
                  </div>
                </div>

                <div className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">Dark Mode</h3>
                      <p className="text-sm text-muted-foreground">
                        Enable dark theme
                      </p>
                    </div>
                    <input type="checkbox" className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <Button 
                className="w-full" 
                size="lg"
                onClick={() => setCurrentStep("complete")}
              >
                Continue
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Complete Step */}
        {currentStep === "complete" && (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 rounded-full bg-green-100 p-3">
                <Icon name="Check" size={32} className="text-green-600" />
              </div>
              <CardTitle className="text-3xl">You're all set!</CardTitle>
              <CardDescription className="text-lg">
                Start exploring your personalized feed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg bg-muted p-4 text-sm space-y-2">
                <p className="font-medium">Pro tips:</p>
                <ul className="space-y-1 text-muted-foreground list-disc list-inside">
                  <li>Use keyboard shortcuts (press ? to see them)</li>
                  <li>Create folders to organize your feeds</li>
                  <li>Set up rules to auto-categorize articles</li>
                  <li>Import more feeds from OPML files</li>
                </ul>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  className="flex-1" 
                  size="lg"
                  onClick={handleComplete}
                >
                  Go to My Feed
                  <Icon name="ArrowRight" size={20} className="ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Skip link */}
        {currentStep !== "complete" && (
          <div className="mt-6 text-center">
            <Link 
              href="/home" 
              className="text-sm text-muted-foreground hover:text-primary"
            >
              Skip onboarding
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
