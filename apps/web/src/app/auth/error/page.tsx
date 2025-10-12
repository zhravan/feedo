import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@feedo/ui";
import { Icon } from "@feedo/ui";
import Link from "next/link";

export default async function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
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
