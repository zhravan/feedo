import { Button } from "@feedo/ui";
import { Icon } from "@feedo/ui";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="text-center space-y-6">
        <Icon name="Rss" size={64} className="mx-auto text-primary" />
        <h1 className="text-4xl font-bold">Welcome to Feedo</h1>
        <p className="text-lg text-muted-foreground max-w-md">
          Your smart, offline-first RSS reader with AI-powered summaries
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/home">
            <Button size="lg">
              Get Started
            </Button>
          </Link>
          <Link href="/add-feed">
            <Button size="lg" variant="outline">
              Add Feed
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

