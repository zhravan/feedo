import { EmptyState, Icon } from "@feedo/ui";

export default function OfflinePage() {
  return (
    <div className="flex h-screen items-center justify-center p-4">
      <EmptyState
        icon={<Icon name="WifiSlash" size={64} />}
        title="You're offline"
        description="This page is not available offline. Please check your internet connection and try again."
      />
    </div>
  );
}

