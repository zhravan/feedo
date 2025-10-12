import { PrismaClient } from "./generated/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting seed...");

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@feedo.app" },
    update: {},
    create: {
      email: "demo@feedo.app",
    },
  });

  console.log(`Created demo user: ${demoUser.email}`);

  const generalFolder = await prisma.folder.upsert({
    where: { id: "demo-folder-general" },
    update: {},
    create: {
      id: "demo-folder-general",
      userId: demoUser.id,
      name: "General",
      color: "#3b82f6",
      position: 0,
    },
  });

  const techFolder = await prisma.folder.upsert({
    where: { id: "demo-folder-tech" },
    update: {},
    create: {
      id: "demo-folder-tech",
      userId: demoUser.id,
      name: "Tech",
      color: "#8b5cf6",
      position: 1,
    },
  });

  console.log(`Created folders: ${generalFolder.name}, ${techFolder.name}`);

  const feeds = [
    {
      id: "demo-feed-hn",
      title: "Hacker News",
      siteUrl: "https://news.ycombinator.com",
      feedUrl: "https://hnrss.org/frontpage",
      folderId: techFolder.id,
      color: "#ff6600",
    },
    {
      id: "demo-feed-github",
      title: "GitHub Blog",
      siteUrl: "https://github.blog",
      feedUrl: "https://github.blog/feed/",
      folderId: techFolder.id,
      color: "#24292e",
    },
    {
      id: "demo-feed-vercel",
      title: "Vercel Blog",
      siteUrl: "https://vercel.com/blog",
      feedUrl: "https://vercel.com/atom",
      folderId: generalFolder.id,
      color: "#000000",
    },
  ];

  for (const feedData of feeds) {
    await prisma.feed.upsert({
      where: { feedUrl: feedData.feedUrl },
      update: {},
      create: {
        ...feedData,
        userId: demoUser.id,
      },
    });
  }

  console.log(`Created ${feeds.length} demo feeds`);

  const sampleArticles = [
    {
      feedId: "demo-feed-hn",
      guid: "https://news.ycombinator.com/item?id=1",
      title: "Welcome to Hacker News",
      url: "https://news.ycombinator.com/item?id=1",
      author: "pg",
      summary:
        "Welcome to Hacker News, a social news website focusing on computer science and entrepreneurship.",
      publishedAt: new Date("2024-01-15T10:00:00Z"),
    },
    {
      feedId: "demo-feed-github",
      guid: "https://github.blog/sample-1",
      title: "GitHub Copilot Updates",
      url: "https://github.blog/sample-1",
      author: "GitHub Team",
      summary:
        "Exciting new updates to GitHub Copilot including improved code suggestions and multi-language support.",
      publishedAt: new Date("2024-01-16T14:30:00Z"),
    },
    {
      feedId: "demo-feed-vercel",
      guid: "https://vercel.com/blog/sample-1",
      title: "Next.js 15 Released",
      url: "https://vercel.com/blog/sample-1",
      author: "Vercel Team",
      summary:
        "Next.js 15 brings performance improvements, better developer experience, and new features for building modern web applications.",
      publishedAt: new Date("2024-01-17T09:00:00Z"),
      starred: true,
    },
  ];

  for (const articleData of sampleArticles) {
    await prisma.article.create({
      data: {
        ...articleData,
        userId: demoUser.id,
      },
    });
  }

  console.log(`Created ${sampleArticles.length} sample articles`);

  const autoStarRule = await prisma.rule.create({
    data: {
      userId: demoUser.id,
      name: "Auto-star important articles",
      enabled: true,
      criteriaJson: {
        operator: "any",
        conditions: [
          { field: "title_contains", value: "Next.js" },
          { field: "title_contains", value: "React" },
          { field: "author_contains", value: "Vercel" },
        ],
      },
      actionsJson: [{ action: "star" }, { action: "tag_add", value: "important" }],
    },
  });

  console.log(`Created demo rule: ${autoStarRule.name}`);
  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
