import { auth } from "@/lib/auth";
import { prisma } from "@feedo/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const lastSyncRev = BigInt(searchParams.get("rev") || "0");

  try {
    const [folders, feeds, articles] = await Promise.all([
      prisma.folder.findMany({
        where: {
          userId: session.user.id,
        },
        orderBy: { position: "asc" },
      }),
      prisma.feed.findMany({
        where: {
          userId: session.user.id,
        },
        orderBy: { addedAt: "desc" },
      }),
      prisma.article.findMany({
        where: {
          userId: session.user.id,
          rev: {
            gt: lastSyncRev,
          },
        },
        orderBy: { updatedAt: "desc" },
        take: 1000,
      }),
    ]);

    const maxRev = articles.reduce(
      (max, article) => (article.rev > max ? article.rev : max),
      lastSyncRev
    );

    return NextResponse.json({
      folders: folders.map((folder) => ({
        id: folder.id,
        name: folder.name,
        color: folder.color,
        position: folder.position,
        createdAt: folder.createdAt.toISOString(),
        updatedAt: new Date().toISOString(),
        rev: 0,
      })),
      feeds: feeds.map((feed) => ({
        id: feed.id,
        title: feed.title,
        siteUrl: feed.siteUrl,
        feedUrl: feed.feedUrl,
        folderId: feed.folderId,
        color: feed.color,
        etag: feed.etag,
        lastModified: feed.lastModified,
        addedAt: feed.addedAt.toISOString(),
        updatedAt: new Date().toISOString(),
        rev: 0,
      })),
      articles: articles.map((article) => ({
        id: article.id,
        feedId: article.feedId,
        guid: article.guid,
        title: article.title,
        author: article.author,
        url: article.url,
        publishedAt: article.publishedAt?.toISOString(),
        summary: article.summary,
        contentText: article.contentText,
        contentHtml: article.contentHtml,
        imageUrl: article.imageUrl,
        paywall: article.paywall,
        read: article.read,
        starred: article.starred,
        archived: article.archived,
        fulltextSource: article.fulltextSource,
        createdAt: article.createdAt.toISOString(),
        updatedAt: article.updatedAt.toISOString(),
        rev: Number(article.rev),
      })),
      rev: Number(maxRev),
    });
  } catch (error) {
    console.error("Sync pull error:", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}

