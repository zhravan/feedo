"use client";

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Icon } from "@feedo/ui";
import Link from "next/link";
import { use } from "react";

export default function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = use(searchParams);
  const error = params.error || "An error occurred";

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Icon name="Warning" size={48} className="mx-auto mb-4 text-destructive" />
          <CardTitle>Authentication Error</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Link href="/auth/signin">
            <Button>Try again</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
