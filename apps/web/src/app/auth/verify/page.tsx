import { Card, CardDescription, CardHeader, CardTitle } from "@feedo/ui";
import { Icon } from "@feedo/ui";

export default function VerifyPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Icon name="EnvelopeSimple" size={48} className="mx-auto mb-4 text-primary" />
          <CardTitle>Check your email</CardTitle>
          <CardDescription>
            A sign in link has been sent to your email address. Please check your inbox and click
            the link to continue.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}

