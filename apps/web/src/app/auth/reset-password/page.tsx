"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Icon } from "@feedo/ui";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token");

  const [isValidating, setIsValidating] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (token) {
      validateToken();
    } else {
      setIsValidating(false);
      setError("Invalid reset link");
    }
  }, [token]);

  const validateToken = async () => {
    try {
      const response = await fetch("/api/user/reset-password/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        const data = await response.json();
        setIsValid(true);
        setEmail(data.email);
        setSuccess(true);
      } else {
        const data = await response.json();
        setError(data.error || "Invalid or expired reset link");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsValidating(false);
    }
  };

  if (isValidating) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-muted/30">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="mx-auto mb-2 rounded-full bg-primary/10 p-3 w-fit">
              <Icon name="Spinner" size={32} className="text-primary animate-spin" />
            </div>
            <CardTitle className="text-center">Validating Reset Link</CardTitle>
            <CardDescription className="text-center">
              Please wait while we verify your reset link...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-muted/30">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="mx-auto mb-2 rounded-full bg-destructive/10 p-3 w-fit">
              <Icon name="Warning" size={32} className="text-destructive" />
            </div>
            <CardTitle className="text-center">Invalid Reset Link</CardTitle>
            <CardDescription className="text-center">{error}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              This link may have expired or already been used. Please request a new password reset.
            </p>
            <div className="space-y-2">
              <Link href="/auth/forgot-password">
                <Button className="w-full">
                  <Icon name="Key" size={16} className="mr-2" />
                  Request New Reset Link
                </Button>
              </Link>
              <Link href="/auth/signin">
                <Button variant="outline" className="w-full">
                  <Icon name="ArrowLeft" size={16} className="mr-2" />
                  Back to Sign In
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-muted/30">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="mx-auto mb-2 rounded-full bg-green-100 p-3 w-fit">
              <Icon name="CheckCircle" size={32} className="text-green-600" />
            </div>
            <CardTitle className="text-center">Password Reset Confirmed</CardTitle>
            <CardDescription className="text-center">
              You can now sign in with your email
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted p-4 text-sm">
              <p className="font-medium mb-2">Since Feedo uses passwordless authentication:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>You'll receive a magic link to sign in</li>
                <li>No password needed - just click the link in your email</li>
                <li>Each link is unique and expires after use</li>
              </ul>
            </div>

            <div className="space-y-2">
              <Link href={`/auth/signin?email=${encodeURIComponent(email)}`}>
                <Button className="w-full">
                  <Icon name="EnvelopeSimple" size={16} className="mr-2" />
                  Sign In with Magic Link
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  <Icon name="House" size={16} className="mr-2" />
                  Go to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-muted/30">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center">Loading...</CardTitle>
            </CardHeader>
          </Card>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}

