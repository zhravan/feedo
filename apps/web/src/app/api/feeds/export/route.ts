import { auth } from "@/lib/auth";
import { prisma } from "@feedo/db";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const feeds = await prisma.feed.findMany({
      where: { userId: session.user.id },
      orderBy: { addedAt: "desc" },
    });

    const opml = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
  <head>
    <title>Feedo Feeds Export</title>
    <dateCreated>${new Date().toUTCString()}</dateCreated>
  </head>
  <body>
${feeds
  .map(
    (feed) =>
      `    <outline type="rss" text="${feed.title}" title="${feed.title}" xmlUrl="${feed.feedUrl}" htmlUrl="${feed.siteUrl}" />`
  )
  .join("\n")}
  </body>
</opml>`;

    return new NextResponse(opml, {
      headers: {
        "Content-Type": "application/xml",
        "Content-Disposition": "attachment; filename=feedo-feeds.opml",
      },
    });
  } catch (error) {
    console.error("OPML export error:", error);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}

