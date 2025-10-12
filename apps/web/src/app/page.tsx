import { Button, Card, CardContent, Icon } from "@feedo/ui";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LandingPage() {
  // Check if user is already signed in
  const session = await auth();
  if (session?.user) {
    redirect("/home");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="fixed top-0 z-50 w-full border-b bg-background/80 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Icon name="Rss" size={28} className="text-primary" />
            <span className="text-xl font-bold">Feedo</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/signin">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/signin">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 pt-32 pb-20">
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm">
            <Icon name="Sparkle" size={16} className="text-primary" />
            <span>Offline-first RSS reader with AI summaries</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Read smarter,<br />
            <span className="text-primary">stay informed</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Feedo is a modern RSS reader that works offline, summarizes articles with AI, 
            and helps you stay on top of your favorite content without the noise.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/auth/signin">
              <Button size="lg" className="w-full sm:w-auto">
                <Icon name="EnvelopeSimple" size={20} className="mr-2" />
                Start Reading Free
              </Button>
            </Link>
            <form action="/api/auth/signin/email" method="POST">
              <input type="hidden" name="email" value="demo@feedo.app" />
              <Button type="submit" size="lg" variant="outline" className="w-full sm:w-auto">
                <Icon name="Eye" size={20} className="mr-2" />
                Try Demo
              </Button>
            </form>
          </div>
          
          <p className="text-sm text-muted-foreground">
            No credit card required • Works offline • Your data stays private
          </p>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-12">
          Everything you need to stay informed
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <FeatureCard
            icon="WifiSlash"
            title="Works Offline"
            description="Read your articles anywhere. All content is cached locally for offline access, perfect for commutes or flights."
          />
          <FeatureCard
            icon="Sparkle"
            title="AI Summaries"
            description="Get the gist quickly with AI-powered summaries. Choose between local processing or cloud APIs."
          />
          <FeatureCard
            icon="ArrowsClockwise"
            title="Multi-Device Sync"
            description="Start reading on your phone, continue on your laptop. Everything syncs seamlessly across devices."
          />
          <FeatureCard
            icon="FunnelSimple"
            title="Smart Filters"
            description="Create rules to auto-tag, star, or archive articles. Keep your reading list organized automatically."
          />
          <FeatureCard
            icon="Lock"
            title="Privacy First"
            description="Your data stays yours. All processing happens locally, with optional cloud sync you control."
          />
          <FeatureCard
            icon="FileArrowUp"
            title="OPML Import"
            description="Moving from another RSS reader? Import all your feeds instantly with OPML support."
          />
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-20 border-t">
        <h2 className="text-3xl font-bold text-center mb-12">
          Start reading in 3 simple steps
        </h2>
        
        <div className="max-w-4xl mx-auto">
          <div className="space-y-12">
            <Step
              number="1"
              title="Sign up with your email"
              description="No passwords needed. We'll send you a magic link to sign in securely."
            />
            <Step
              number="2"
              title="Add your favorite feeds"
              description="Import from OPML, choose from popular feeds, or add any RSS/Atom URL."
            />
            <Step
              number="3"
              title="Read anywhere, anytime"
              description="Articles sync to your device for offline reading. AI summaries help you read faster."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="max-w-2xl mx-auto bg-primary/5 border-primary/20">
          <CardContent className="p-8 text-center space-y-6">
            <h2 className="text-3xl font-bold">Ready to upgrade your reading?</h2>
            <p className="text-muted-foreground text-lg">
              Join thousands who've made their reading more efficient with Feedo.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signin">
                <Button size="lg">
                  Get Started Free
                  <Icon name="ArrowRight" size={20} className="ml-2" />
                </Button>
              </Link>
              <Link href="#features">
                <Button size="lg" variant="ghost">
                  Learn More
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Icon name="Rss" size={20} className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                © 2024 Feedo. Open source and proud.
              </span>
            </div>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="https://github.com/zhravan/feedo" className="text-muted-foreground hover:text-foreground">
                GitHub
              </Link>
              <Link href="/privacy" className="text-muted-foreground hover:text-foreground">
                Privacy
              </Link>
              <Link href="/terms" className="text-muted-foreground hover:text-foreground">
                Terms
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { 
  icon: string; 
  title: string; 
  description: string; 
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardContent className="p-6">
        <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3">
          <Icon name={icon as any} size={24} className="text-primary" />
        </div>
        <h3 className="mb-2 text-xl font-semibold">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function Step({ number, title, description }: { 
  number: string; 
  title: string; 
  description: string; 
}) {
  return (
    <div className="flex gap-6">
      <div className="flex-shrink-0">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
          {number}
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}