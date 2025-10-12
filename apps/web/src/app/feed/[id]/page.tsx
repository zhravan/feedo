import { FeedView } from "@/components/feeds/feed-view";

export default async function FeedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <FeedView feedId={id} />;
}
