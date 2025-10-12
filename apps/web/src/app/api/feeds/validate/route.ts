import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch feed");
    }

    const text = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(text, "text/xml");

    const isRSS = doc.querySelector("rss");
    const isAtom = doc.querySelector("feed");

    if (!isRSS && !isAtom) {
      throw new Error("Invalid feed format");
    }

    let title = "";
    let siteUrl = "";

    if (isRSS) {
      title = doc.querySelector("channel > title")?.textContent || "Untitled Feed";
      siteUrl = doc.querySelector("channel > link")?.textContent || url;
    } else if (isAtom) {
      title = doc.querySelector("feed > title")?.textContent || "Untitled Feed";
      siteUrl = doc.querySelector("feed > link[rel='alternate']")?.getAttribute("href") || url;
    }

    return NextResponse.json({
      title,
      siteUrl,
      feedUrl: url,
    });
  } catch (error) {
    console.error("Feed validation error:", error);
    return NextResponse.json(
      { error: "Failed to validate feed" },
      { status: 500 }
    );
  }
}

