import { auth } from "@/lib/auth";
import { prisma } from "@feedo/db";
import { NextResponse } from "next/server";

interface SyncArticle {
  id: string;
  read?: boolean;
  starred?: boolean;
  archived?: boolean;
  rev: number;
}

interface PushPayload {
  articles: SyncArticle[];
  folders?: Array<{
    id: string;
    name: string;
    color?: string;
    position: number;
  }>;
  feeds?: Array<{
    id: string;
    folderId?: string;
  }>;
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const payload: PushPayload = await request.json();

    const updates = [];

    if (payload.articles?.length) {
      for (const article of payload.articles) {
        const existing = await prisma.article.findUnique({
          where: { id: article.id },
          select: { rev: true, userId: true },
        });

        if (existing && existing.userId === session.user.id) {
          if (BigInt(article.rev) >= existing.rev) {
            updates.push(
              prisma.article.update({
                where: { id: article.id },
                data: {
                  read: article.read,
                  starred: article.starred,
                  archived: article.archived,
                  rev: BigInt(article.rev) + BigInt(1),
                },
              })
            );
          }
        }
      }
    }

    if (payload.folders?.length) {
      for (const folder of payload.folders) {
        updates.push(
          prisma.folder.upsert({
            where: { id: folder.id },
            update: {
              name: folder.name,
              color: folder.color,
              position: folder.position,
            },
            create: {
              id: folder.id,
              userId: session.user.id,
              name: folder.name,
              color: folder.color,
              position: folder.position,
            },
          })
        );
      }
    }

    if (payload.feeds?.length) {
      for (const feed of payload.feeds) {
        updates.push(
          prisma.feed.update({
            where: { id: feed.id },
            data: {
              folderId: feed.folderId,
            },
          })
        );
      }
    }

    await Promise.all(updates);

    await prisma.device.updateMany({
      where: { userId: session.user.id },
      data: {
        lastSyncAt: new Date(),
        rev: {
          increment: 1,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Sync push error:", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}

