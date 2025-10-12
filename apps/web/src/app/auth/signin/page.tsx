"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Icon } from "@feedo/ui";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, useEffect } from "react";

function SignInContent() {
  const searchParams = useSearchParams();
  const emailParam = searchParams?.get("email");
  const callbackUrl = searchParams?.get("callbackUrl") || "/home";

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [emailParam]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/signin/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, callbackUrl }),
      });

      if (response.ok) {
        setSubmitted(true);
      }
    } catch (error) {
      console.error("Sign in error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 bg-gradient-to-b from-background to-muted/20">
        <div className="space-y-6">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <Icon name="EnvelopeSimple" size={48} className="mx-auto mb-4 text-primary" />
              <CardTitle>Check your email</CardTitle>
              <CardDescription>
                We sent a magic link to <strong>{email}</strong>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-4 text-sm space-y-2">
                <p className="font-medium flex items-center gap-2">
                  <Icon name="Info" size={16} />
                  What's a magic link?
                </p>
                <p className="text-muted-foreground">
                  A secure, one-time link that signs you in without a password. 
                  The link expires in 24 hours for your security.
                </p>
              </div>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                }}
              >
                Try a different email
              </Button>
            </CardContent>
          </Card>
          
          <div className="text-center">
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
              <Icon name="ArrowLeft" size={14} className="inline mr-1" />
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-gradient-to-b from-background to-muted/20">
      <div className="space-y-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-2">
            <Link href="/" className="inline-block">
              <Icon name="Rss" size={48} className="mx-auto text-primary" />
            </Link>
            <CardTitle className="text-2xl">Welcome to Feedo</CardTitle>
            <CardDescription>
              Sign in or create an account with your email
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  disabled={isLoading}
                  className="h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
              
              <Button type="submit" className="w-full h-12" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Icon name="SpinnerGap" size={16} className="mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Icon name="EnvelopeSimple" size={20} className="mr-2" />
                    Continue with Email
                  </>
                )}
              </Button>

              <div className="space-y-2 text-center text-sm">
                <p className="text-muted-foreground">
                  No password needed. We'll email you a secure sign-in link.
                </p>
              </div>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <form action="/api/auth/signin/email" method="POST">
                <input type="hidden" name="email" value="demo@feedo.app" />
                <input type="hidden" name="callbackUrl" value={callbackUrl} />
                <Button type="submit" variant="outline" className="w-full h-12">
                  <Icon name="Eye" size={20} className="mr-2" />
                  Try Demo Account
                </Button>
              </form>
              
              <div className="text-center">
                <Link href="/auth/forgot-password" className="text-sm text-muted-foreground hover:text-primary underline">
                  Need help signing in?
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground max-w-md">
          <p>
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline hover:text-primary">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline hover:text-primary">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-4 bg-gradient-to-b from-background to-muted/20">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle>Loading...</CardTitle>
            </CardHeader>
          </Card>
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}